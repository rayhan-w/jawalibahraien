import React from 'react';
import Link from 'next/link';
import pool from '@/lib/db';
import { imgVersion } from '@/lib/rows';
import ProductCard from '@/components/ProductCard';
import HomeHeroSlider from '@/components/HomeHeroSlider';
import HomeBrandMarquee from '@/components/HomeBrandMarquee';
import HomeCategorySlider from '@/components/HomeCategorySlider';
import HomeSectionHeader from '@/components/HomeSectionHeader';
import FlashSaleBanner from '@/components/FlashSaleBanner';
import HomeTrustBadges from '@/components/HomeTrustBadges';
import HomeNewsletterSection from '@/components/HomeNewsletterSection';
import HomeProductFeed from '@/components/HomeProductFeed';
import ProductSlider from '@/components/ProductSlider';
import HomeBranches from '@/components/HomeBranches';
import { brandsFromProducts } from '@/lib/brand';

export const revalidate = 300;

const PRODUCT_CARD_FIELDS = `
  p.id, p.title, p.title_ar, p.brand, p.price, p.old_price, p.stock, 
  p.badge, p.badge_ar,
  CASE 
    WHEN p.image LIKE 'data:%' THEN CONCAT('/api/products/', p.id, '/image?v=', MD5(p.image)) 
    ELSE COALESCE(p.image, '/logo.PNG') 
  END AS image, 
  (SELECT COALESCE(AVG(rating),0) FROM reviews WHERE product_id = p.id AND status = 'approved') AS rating,
  (SELECT COUNT(*) FROM reviews WHERE product_id = p.id AND status = 'approved') AS reviews_count,
  p.condition, 
  p.category_id, p.sub_category, p.is_featured, p.is_bestseller, p.is_new, p.sort_order,
  COALESCE(p.views, 0) AS views
`;

function sanitizeProducts(products) {
  return (products || []).map((p) => {
    let img = p.image;
    if (img && img.startsWith('data:')) {
      img = `/api/products/${p.id}/image`;
    }
    return {
      ...p,
      image: img || '/logo.PNG',
    };
  });
}

async function getFeaturedProducts() {
  try {
    // 1. Fetch products explicitly marked as featured by admin (ordered by sort_order)
    const [products] = await pool.query(
      `SELECT ${PRODUCT_CARD_FIELDS}, c.name AS category_name, c.slug AS category_slug 
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE (p.is_active = 1 OR p.is_active IS NULL) AND p.is_featured = 1
       ORDER BY CASE WHEN p.sort_order > 0 THEN p.sort_order ELSE 999999 END ASC, p.id DESC LIMIT 8`
    );

    if (products && products.length > 0) {
      return sanitizeProducts(products);
    }

    // Fallback: If no products have been flagged as featured, show items ordered by sort_order
    const [latest] = await pool.query(
      `SELECT ${PRODUCT_CARD_FIELDS}, c.name AS category_name, c.slug AS category_slug 
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE (p.is_active = 1 OR p.is_active IS NULL)
       ORDER BY CASE WHEN p.sort_order > 0 THEN p.sort_order ELSE 999999 END ASC, p.id DESC LIMIT 4`
    );
    return sanitizeProducts(latest || []);
  } catch (e) {
    console.error('Error fetching featured products:', e);
    return [];
  }
}

async function getTopSellingProducts() {
  try {
    const [products] = await pool.query(
      `SELECT ${PRODUCT_CARD_FIELDS}, c.name AS category_name, c.slug AS category_slug,
              COALESCE(sales.sold_units, 0) AS total_sold
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN (
         SELECT product_id, SUM(quantity) AS sold_units
         FROM order_items
         GROUP BY product_id
       ) sales ON p.id = sales.product_id
       WHERE (p.is_active = 1 OR p.is_active IS NULL)
         AND (p.is_bestseller = 1 OR sales.sold_units > 0)
       ORDER BY p.is_bestseller DESC, total_sold DESC, p.id DESC
       LIMIT 8`
    );
    return sanitizeProducts(products || []);
  } catch (e) {
    console.error('Error fetching top selling products:', e);
    return [];
  }
}

async function getCategories() {
  try {
    let categories = [];
    try {
      const [rows] = await pool.query('SELECT id, name, name_ar, slug, icon, sort_order, image FROM categories ORDER BY sort_order ASC, id ASC');
      categories = rows;
    } catch {
      // categories.image column may not exist yet (setup migration
      // pending) — fall back to the column list without it.
      const [rows] = await pool.query('SELECT id, name, name_ar, slug, icon, sort_order FROM categories ORDER BY sort_order ASC, id ASC');
      categories = rows;
    }
    // Tile photo priority: (1) the category's OWN image uploaded in
    // Admin → Categories; (2) the newest product photo in the category
    // (client wants real product pictures on the tiles, not icons);
    // (3) the category icon. Data-URI images go through image routes.
    try {
      const [imgs] = await pool.query(
        `SELECT p.category_id, p.id, p.image FROM products p
         WHERE p.image IS NOT NULL AND p.image <> ''
         ORDER BY p.id DESC`
      );
      const byCat = new Map();
      for (const row of imgs || []) {
        const key = String(row.category_id);
        if (!byCat.has(key)) {
          byCat.set(
            key,
            String(row.image).startsWith('data:')
              ? `/api/products/${row.id}/image?v=${imgVersion(row.image)}`
              : row.image
          );
        }
      }
      for (const c of categories || []) {
        const own = c.image ? String(c.image) : '';
        if (own.startsWith('data:')) c.image = `/api/categories/${c.id}/image?v=${imgVersion(own)}`;
        else if (own) c.image = own;
        else c.image = byCat.get(String(c.id)) || '';
      }
    } catch {}
    return categories || [];
  } catch (e) {
    console.error('Error fetching categories:', e);
    return [];
  }
}

async function getBranches() {
  // Branches (client request, Morslon-style location section): stored as
  // a JSON array in settings.branches so more showrooms can be added
  // later; until then a single Arad branch is built from store settings.
  try {
    const [rows] = await pool.query('SELECT setting_key, setting_value FROM settings');
    const map = {};
    for (const r of rows || []) map[r.setting_key] = r.setting_value;
    if (map.branches) {
      try {
        const parsed = JSON.parse(map.branches);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {}
    }
    // NOTE: settings.store_address still holds the old Bangladesh shop
    // address from the site's BD template — never use it here. The
    // Bahrain store address is the one from the client's policies file.
    return [
      {
        name: 'Arad',
        name_ar: 'عراد',
        address: 'Avenue 29, Restaurant Road, Arad, Bahrain',
        address_ar: 'شارع ٢٩، طريق المطاعم، عراد، البحرين',
        phone: map.store_phone || '+973 1767 0616',
        hours: 'Daily 9:00 AM – 2:00 AM',
        map_query: 'Jawaly Telecom Arad Bahrain',
        maps_link: 'https://maps.app.goo.gl/ELTRTtoPJ16hfU5G9',
      },
    ];
  } catch (e) {
    return [
      {
        name: 'Arad',
        name_ar: 'عراد',
        address: 'Avenue 29, Restaurant Road, Arad, Bahrain',
        address_ar: 'شارع ٢٩، طريق المطاعم، عراد، البحرين',
        phone: '+973 1767 0616',
        hours: 'Daily 9:00 AM – 2:00 AM',
        map_query: 'Jawaly Telecom Arad Bahrain',
        maps_link: 'https://maps.app.goo.gl/ELTRTtoPJ16hfU5G9',
      },
    ];
  }
}

async function getBrands() {
  try {
    const [rows] = await pool.query('SELECT brand, image FROM products');
    const list = rows && rows.length > 0 ? rows : pool.hasDb ? [] : pool.getMockDb ? pool.getMockDb().products : [];
    const derived = brandsFromProducts(list);
    // Brands table (Admin → Brands) wins when it has rows: real logos first.
    try {
      const [brandRows] = await pool.query(
        'SELECT * FROM brands WHERE is_active = 1 ORDER BY sort_order ASC, name ASC'
      );
      if (brandRows && brandRows.length > 0) {
        const bySlug = new Map(derived.map((b) => [b.slug, b]));
        return brandRows.map((r) => {
          const d = bySlug.get(r.slug);
          const logo = r.logo
            ? String(r.logo).startsWith('data:')
              ? `/api/brands/${r.id}/logo`
              : r.logo
            : '';
          return {
            name: r.name,
            name_ar: r.name_ar || '',
            slug: r.slug,
            logo,
            image: logo || (d ? d.image : ''),
            count: d ? d.count : 0,
          };
        });
      }
    } catch (e) {
      // brands table not created yet — fall through to derived brands
    }
    return derived.map((b) => ({ ...b, logo: '', name_ar: '' }));
  } catch (e) {
    return [];
  }
}

async function getHomepageSettings() {
  try {
    const [rows] = await pool.query(
      "SELECT setting_key, setting_value FROM settings WHERE setting_key IN ('homepage_top_seller_enabled', 'homepage_top_seller_title', 'store_name')"
    );
    const map = {};
    for (const r of rows) {
      map[r.setting_key] = r.setting_value;
    }
    return map;
  } catch (e) {
    return {};
  }
}

async function getBanners() {
  try {
    const [banners] = await pool.query(
      `SELECT id, badge, title, subtitle, button_text AS cta_primary, link AS cta_primary_link, 
              CASE WHEN image LIKE 'data:%' THEN CONCAT('/api/banners/', id, '/image?v=', CRC32(image)) ELSE image END AS image, 
              title AS alt, sort_order 
       FROM banners 
       WHERE is_active = 1 
       ORDER BY sort_order ASC, id DESC`
    );
    return banners && banners.length > 0 ? banners : [];
  } catch (e) {
    console.error('Error fetching banners:', e);
    return [];
  }
}

async function getFlashSaleData() {
  try {
    const [settingsRows] = await pool.query(
      "SELECT setting_key, setting_value FROM settings WHERE setting_key LIKE 'flash_sale_%'"
    );
    const flashSettings = {};
    for (const r of settingsRows) {
      flashSettings[r.setting_key] = r.setting_value;
    }

    const isEnabled = flashSettings.flash_sale_enabled !== 'false' && flashSettings.flash_sale_enabled !== '0';
    if (!isEnabled) {
      return {
        settings: JSON.parse(JSON.stringify(flashSettings)),
        products: [],
      };
    }

    let flashProducts = [];
    const ids = [];
    if (flashSettings.flash_sale_product_ids && flashSettings.flash_sale_product_ids.trim()) {
      flashSettings.flash_sale_product_ids
        .split(',')
        .map((id) => parseInt(id.trim(), 10))
        .filter((id) => !isNaN(id) && id > 0)
        .forEach((id) => ids.push(id));

      if (ids.length > 0) {
        const placeholders = ids.map(() => '?').join(',');
        const [rows] = await pool.query(
          `SELECT ${PRODUCT_CARD_FIELDS}, c.name AS category_name, c.slug AS category_slug
           FROM products p
           LEFT JOIN categories c ON p.category_id = c.id
           WHERE p.id IN (${placeholders}) AND (p.is_active = 1 OR p.is_active IS NULL)
           LIMIT 12`,
          ids
        );
        flashProducts = rows || [];
      }
    }

    // Also include products that have badge "Flash Sale" or "⚡ Flash Sale"
    const [badgeRows] = await pool.query(
      `SELECT ${PRODUCT_CARD_FIELDS}, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE (p.badge = 'Flash Sale' OR p.badge LIKE '%Flash%') AND (p.is_active = 1 OR p.is_active IS NULL)
       ORDER BY p.id DESC
       LIMIT 12`
    );

    if (badgeRows && badgeRows.length > 0) {
      const existingIds = new Set(flashProducts.map((p) => p.id));
      for (const bp of badgeRows) {
        if (!existingIds.has(bp.id) && flashProducts.length < 12) {
          flashProducts.push(bp);
          existingIds.add(bp.id);
        }
      }
    }

    return {
      settings: JSON.parse(JSON.stringify(flashSettings)),
      products: sanitizeProducts(flashProducts),
    };
  } catch (e) {
    console.error('Error fetching flash sale data:', e);
    return { settings: {}, products: [] };
  }
}

export default async function HomePage() {
  const [featured, bestSellers, categories, banners, flashSaleData, homeSettings, brands, branches] = await Promise.all([
    getFeaturedProducts(),
    getTopSellingProducts(),
    getCategories(),
    getBanners(),
    getFlashSaleData(),
    getHomepageSettings(),
    getBrands(),
    getBranches(),
  ]);

  return (
    <div className="home-main-container" style={{ maxWidth: '1250px', margin: '0 auto', padding: '15px 15px 60px 15px' }}>
      {/* 1. Hero Banner matching mockup */}
      <section className="home-hero-section" style={{ marginBottom: '35px' }}>
        <HomeHeroSlider initialSlides={banners} />
      </section>

      {/* 2. Shop By Category matching mockup */}
      <section className="home-category-section" style={{ marginBottom: '35px' }}>
        <HomeCategorySlider categories={categories} />
      </section>

      {/* 2b. Shop By Brand */}
      {brands.length > 0 && (
        <section className="home-brand-section" style={{ marginBottom: '35px' }}>
          <HomeSectionHeader
            titleEn="Shop by Brand"
            titleAr="تسوق حسب العلامة التجارية"
            viewAllLink="/brands"
          />
          <HomeBrandMarquee brands={brands} />
        </section>
      )}

      {/* 3. Featured Products with Tabs */}
      <section className="home-featured-section" style={{ marginBottom: '45px' }}>
        <HomeSectionHeader
          titleKey="featured_products"
          titleEn="Featured Products"
          titleAr="المنتجات المميزة"
          viewAllLink="/products"
          showTabs={true}
        />

        {/* 4-Column Product Grid */}
        {featured.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', background: 'var(--card-bg)', borderRadius: '16px', border: '1px dashed var(--border-color)', color: 'var(--text-muted)' }}>
            <i className="fa-solid fa-box-open" style={{ fontSize: '32px', color: '#CBD5E1', marginBottom: '10px' }}></i>
            <p style={{ margin: 0, fontSize: '14px' }}>No products available at the moment. Please check back soon!</p>
          </div>
        ) : (
          <ProductSlider products={featured} />
        )}
      </section>

      {/* 4. Dynamic Flash Sale Banner & Featured Deals */}
      {flashSaleData.settings.flash_sale_enabled !== 'false' && flashSaleData.settings.flash_sale_enabled !== '0' && (
        <FlashSaleBanner settings={flashSaleData.settings} products={flashSaleData.products} />
      )}

      {/* 5. Top Selling Products */}
      {homeSettings?.homepage_top_seller_enabled !== 'false' && homeSettings?.homepage_top_seller_enabled !== '0' && bestSellers.length > 0 && (
        <section style={{ marginBottom: '45px' }}>
          <HomeSectionHeader
            titleKey="top_seller"
            titleEn={homeSettings?.homepage_top_seller_title || 'Top Seller'}
            titleAr="الأكثر مبيعاً"
            viewAllLink="/products"
          />

          <ProductSlider products={bestSellers} />
        </section>
      )}

      {/* 5b. Our Products — Morslon-style tabbed section: category
          tabs, each tab's products in their own grid, auto-loading
          on scroll (client's infinite-scroll ask kept inside tabs). */}
      <HomeProductFeed
        categories={categories}
        excludeIds={[
          ...featured.map((p) => p.id),
          ...bestSellers.map((p) => p.id),
          ...(flashSaleData.products || []).map((p) => p.id),
        ]}
      />

      {/* 5c. Branches / location with map (client request, Morslon-style) */}
      <HomeBranches branches={branches} />

      {/* 6. Why Shop With Us? (Bilingual) */}
      <HomeTrustBadges />

      {/* 7. Newsletter Card (Bilingual) */}
      <HomeNewsletterSection />
    </div>
  );
}
