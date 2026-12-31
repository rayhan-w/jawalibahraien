import React, { cache } from 'react';
import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import ProductDetailClientView from '@/components/ProductDetailClientView';

export const revalidate = 900;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://jawalibahrain.com';

const getProduct = cache(async (id) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
         p.id, p.category_id, p.sub_category, p.sku, p.title, p.title_ar, p.brand, p.price, p.old_price, 
         p.stock, p.badge, p.badge_ar,
         CASE WHEN p.image LIKE 'data:%' THEN CONCAT('/api/products/', p.id, '/image') ELSE COALESCE(p.image, '/logo.PNG') END AS image,
         p.gallery_images, p.description, p.description_ar, p.is_featured, p.is_bestseller, p.is_new, p.is_active, 
         p.created_at, p.condition,
         (SELECT COALESCE(AVG(rating),0) FROM reviews WHERE product_id = p.id AND status = 'approved') AS rating,
         (SELECT COUNT(*) FROM reviews WHERE product_id = p.id AND status = 'approved') AS reviews_count,
         p.features, p.features_ar, p.warranty, 
         p.colors, p.sizes, p.short_description, p.short_description_ar, COALESCE(p.views, 0) AS views,
         c.name AS category_name, c.name_ar AS category_name_ar, c.slug AS category_slug 
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [id]
    );
    if (rows.length === 0) return null;
    return rows[0];
  } catch (e) {
    console.error('Error fetching product:', e);
    return null;
  }
});

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) {
    return {
      title: 'Product Not Found',
    };
  }

  const title = `${product.title} - Price in Bahrain`;
  const desc = product.short_description || product.description || `Buy ${product.title} at best price in Bahrain with official warranty and fast cash on delivery.`;
  const img = product.image?.startsWith('http') ? product.image : `${SITE_URL}${product.image || '/logo.PNG'}`;

  return {
    title,
    description: desc,
    alternates: {
      canonical: `${SITE_URL}/product/${product.id}`,
    },
    openGraph: {
      title: `${product.title} | Jawaly Bahrain`,
      description: desc,
      url: `${SITE_URL}/product/${product.id}`,
      siteName: 'Jawaly Bahrain',
      images: [
        {
          url: img,
          width: 800,
          height: 800,
          alt: product.title,
        },
      ],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.title} | Jawaly Bahrain`,
      description: desc,
      images: [img],
    },
  };
}

async function getRelatedProducts(categoryId, currentId) {
  try {
    const [rows] = await pool.query(
      `SELECT 
         id, title, title_ar, brand, price, old_price, stock, badge, badge_ar,
         CASE WHEN image LIKE 'data:%' THEN CONCAT('/api/products/', id, '/image') ELSE COALESCE(image, '/logo.PNG') END AS image,
         (SELECT COALESCE(AVG(rating),0) FROM reviews WHERE product_id = products.id AND status = 'approved') AS rating,
         (SELECT COUNT(*) FROM reviews WHERE product_id = products.id AND status = 'approved') AS reviews_count,
         condition, category_id, is_featured, is_bestseller, is_new
       FROM products 
       WHERE category_id = ? AND id != ? AND (is_active = 1 OR is_active IS NULL)
       LIMIT 4`,
      [categoryId || 0, currentId]
    );
    return rows || [];
  } catch (e) {
    return [];
  }
}

export default async function ProductDetailPage({ params }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product.category_id, product.id);
  const isStockOut = Number(product.stock ?? 0) <= 0;

  const discountPercent =
    product.old_price && Number(product.old_price) > Number(product.price)
      ? Math.round(((Number(product.old_price) - Number(product.price)) / Number(product.old_price)) * 100)
      : null;

  const jsonLdProduct = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    image: [product.image?.startsWith('http') ? product.image : `${SITE_URL}${product.image || '/logo.PNG'}`],
    description: product.description || product.short_description || `${product.title} from Jawaly Bahrain`,
    sku: product.sku || `JWL-${product.id}`,
    brand: {
      '@type': 'Brand',
      name: product.brand || 'Jawaly Bahrain',
    },
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/product/${product.id}`,
      priceCurrency: 'BDT',
      price: product.price,
      priceValidUntil: '2027-12-31',
      availability: isStockOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
      itemCondition: String(product.condition).toLowerCase() === 'old' ? 'https://schema.org/UsedCondition' : 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: 'Jawaly Bahrain',
      },
    },
    ...(Number(product.reviews_count) > 0 ? { aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: parseFloat(product.rating),
      reviewCount: parseInt(product.reviews_count, 10),
    } } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdProduct) }}
      />
      <ProductDetailClientView product={product} related={related} />
    </>
  );
}
