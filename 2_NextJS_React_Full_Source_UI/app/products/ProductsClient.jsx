'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import ProductCard from '@/components/ProductCard';
import { trackEvent } from '@/lib/track';

export default function ProductsClient({
  initialProducts = [],
  initialCategories = [],
  initialSubCategories = [],
}) {
  const searchParams = useSearchParams();
  const { lang = 'en', t, formatPrice, formatNumber } = useCart();
  const isAr = lang === 'ar';

  const getCatLabel = (c) => (isAr ? (c?.name_ar || c?.name) : (c?.name || c?.name_ar));
  const categoryParam = searchParams.get('category');
  const subcategoryParam = searchParams.get('subcategory') || searchParams.get('sub_category');
  const searchParam = searchParams.get('search');

  const [products, setProducts] = useState(initialProducts);
  const [catalogProducts, setCatalogProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [subcategories, setSubcategories] = useState(initialSubCategories);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam || 'all');
  const [selectedSubCategory, setSelectedSubCategory] = useState(subcategoryParam || 'all');
  const [searchTerm, setSearchTerm] = useState(searchParam || '');
  const [sortBy, setSortBy] = useState('popular');
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [selectedRating, setSelectedRating] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const isFirstMount = useRef(true);

  // Sync with URL parameters if user navigated via link or back/forward
  useEffect(() => {
    if (categoryParam) setSelectedCategory(categoryParam);
    if (subcategoryParam) setSelectedSubCategory(subcategoryParam);
    if (searchParam) setSearchTerm(searchParam);
  }, [categoryParam, subcategoryParam, searchParam]);

  // Listen to browser popstate (back/forward button)
  useEffect(() => {
    const handlePopState = () => {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        setSelectedCategory(params.get('category') || 'all');
        setSelectedSubCategory(params.get('subcategory') || params.get('sub_category') || 'all');
        if (params.get('search')) setSearchTerm(params.get('search'));
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Ensure full catalog products are loaded for accurate live counts
  useEffect(() => {
    if (catalogProducts.length === 0) {
      fetch('/api/products?all=true&light=1')
        .then((res) => res.json())
        .then((json) => {
          if (json.success && json.data) setCatalogProducts(json.data);
        })
        .catch((err) => console.error('Error fetching catalog products for counts:', err));
    }
  }, [catalogProducts.length]);

  // Load categories if not provided from server
  useEffect(() => {
    if (categories.length === 0) {
      fetch('/api/categories')
        .then((res) => res.json())
        .then((json) => {
          if (json.success) setCategories(json.data || []);
        })
        .catch((err) => console.error(err));
    }
  }, [categories.length]);

  // Load subcategories if not provided from server
  useEffect(() => {
    if (subcategories.length === 0) {
      fetch('/api/categories/sub')
        .then((res) => res.json())
        .then((json) => {
          if (json.success) setSubcategories(json.data || []);
        })
        .catch((err) => console.error(err));
    }
  }, [subcategories.length]);

  // Sync state changes with URL query parameters
  const updateUrlParams = (cat, sub) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (!cat || cat === 'all') {
      url.searchParams.delete('category');
    } else {
      url.searchParams.set('category', cat);
    }
    if (!sub || sub === 'all') {
      url.searchParams.delete('subcategory');
      url.searchParams.delete('sub_category');
    } else {
      url.searchParams.set('subcategory', sub);
    }
    window.history.pushState(null, '', url.pathname + url.search);
  };

  const handleSelectCategory = (catSlug) => {
    setSelectedCategory(catSlug);
    setSelectedSubCategory('all');
    updateUrlParams(catSlug, 'all');
  };

  const handleSelectSubCategory = (subSlug) => {
    setSelectedSubCategory(subSlug);
    updateUrlParams(selectedCategory, subSlug);
  };

  // Derive counts dynamically from real catalog dataset
  const getCategoryCount = (c) => {
    if (c === 'all') return catalogProducts.length;
    return catalogProducts.filter((p) => {
      if (p.category_id && Number(p.category_id) === Number(c.id)) return true;
      if (p.category_slug && p.category_slug.toLowerCase() === c.slug.toLowerCase()) return true;
      if (p.category_name && p.category_name.toLowerCase() === c.name.toLowerCase()) return true;
      return false;
    }).length;
  };

  const activeCategoryObj =
    selectedCategory !== 'all'
      ? categories.find(
          (c) =>
            c.slug.toLowerCase() === selectedCategory.toLowerCase() ||
            c.name.toLowerCase() === selectedCategory.toLowerCase() ||
            String(c.id) === String(selectedCategory)
        )
      : null;

  const activeCategorySubcategories = activeCategoryObj
    ? subcategories.filter((s) => Number(s.category_id) === Number(activeCategoryObj.id))
    : [];

  // Load products based on filters
  useEffect(() => {
    if (
      isFirstMount.current &&
      initialProducts.length > 0 &&
      selectedCategory === 'all' &&
      selectedSubCategory === 'all' &&
      !searchTerm.trim() &&
      sortBy === 'popular'
    ) {
      isFirstMount.current = false;
      return;
    }
    isFirstMount.current = false;

    setLoading(true);
    let url = `/api/products?`;
    if (selectedCategory && selectedCategory !== 'all') {
      url += `category=${encodeURIComponent(selectedCategory)}&`;
    }
    if (selectedSubCategory && selectedSubCategory !== 'all') {
      url += `subcategory=${encodeURIComponent(selectedSubCategory)}&`;
    }
    if (searchTerm.trim()) {
      url += `search=${encodeURIComponent(searchTerm.trim())}&`;
    }
    if (sortBy === 'price_asc') {
      url += `sort=price_asc&`;
    } else if (sortBy === 'price_desc') {
      url += `sort=price_desc&`;
    }

    fetch(url)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setProducts(json.data || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedCategory, selectedSubCategory, searchTerm, sortBy, initialProducts.length]);

  // Filter products by price range client-side in Bahrain Dinars (BHD)
  const filteredProducts = products.filter((p) => {
    const price = Number(p.price);
    if (selectedPriceRange === '0-5') return price <= 5;
    if (selectedPriceRange === '5-15') return price > 5 && price <= 15;
    if (selectedPriceRange === '15-30') return price > 15 && price <= 30;
    if (selectedPriceRange === '30+') return price > 30;
    return true;
  });

  const lastSearchTerm = useRef('');
  useEffect(() => {
    const term = (searchTerm || '').trim();
    if (!term || lastSearchTerm.current === term) return;
    lastSearchTerm.current = term;
    trackEvent('search', { search_term: term });
  }, [searchTerm]);

  const lastListSignature = useRef('');
  useEffect(() => {
    if (!filteredProducts || filteredProducts.length === 0) return;
    const items = filteredProducts;
    const signature = items.map((p) => String(p.id)).join(',');
    if (lastListSignature.current === signature) return;
    lastListSignature.current = signature;
    trackEvent('view_item_list', {
      ecommerce: {
        items: items.slice(0, 20).map((p) => ({
          item_id: String(p.id),
          item_name: p.title,
          price: Number(p.price) || 0,
        })),
      },
    });
  }, [filteredProducts]);

  // Default view is 'auto' (client request, Morslon-style): products keep
  // loading automatically as the customer scrolls — no page selection
  // needed. Picking 12/24/48 in the Show dropdown switches back to
  // classic numbered pagination; 'all' renders everything at once.
  const [itemsPerPage, setItemsPerPage] = useState('auto');
  const [visibleCount, setVisibleCount] = useState(12);
  const effectivePerPage = itemsPerPage === 'all' || itemsPerPage === 'auto' ? Math.max(filteredProducts.length, 1) : Number(itemsPerPage);
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / effectivePerPage));

  useEffect(() => {
    setCurrentPage(1);
    setVisibleCount(12);
  }, [selectedCategory, selectedPriceRange, selectedRating, searchTerm, sortBy, itemsPerPage]);

  const startIndex = (currentPage - 1) * effectivePerPage;
  const paginatedProducts =
    itemsPerPage === 'all'
      ? filteredProducts
      : itemsPerPage === 'auto'
        ? filteredProducts.slice(0, visibleCount)
        : filteredProducts.slice(startIndex, startIndex + effectivePerPage);

  const loadSentinelRef = useRef(null);
  useEffect(() => {
    if (itemsPerPage !== 'auto') return;
    const el = loadSentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((c) => Math.min(c + 12, filteredProducts.length));
        }
      },
      { rootMargin: '700px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [itemsPerPage, filteredProducts]);

  const handlePageChange = (newPage) => {
    if (newPage < 1) newPage = 1;
    if (newPage > totalPages) newPage = totalPages;
    setCurrentPage(newPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  };

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, '...', totalPages];
    }
    if (currentPage >= totalPages - 3) {
      return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  };

  const clearFilters = () => {
    handleSelectCategory('all');
    handleSelectSubCategory('all');
    setSelectedPriceRange('all');
    setSelectedBrand('all');
    setSelectedRating('all');
    setSearchTerm('');
    setSortBy('popular');
    setCurrentPage(1);
  };

  const matchedCat = categories.find(
    (c) =>
      c.slug?.toLowerCase() === selectedCategory?.toLowerCase() ||
      c.name?.toLowerCase() === selectedCategory?.toLowerCase()
  );
  const matchedSub = subcategories.find(
    (s) =>
      s.slug?.toLowerCase() === selectedSubCategory?.toLowerCase() ||
      s.name?.toLowerCase() === selectedSubCategory?.toLowerCase()
  );

  const currentCategoryTitle =
    selectedCategory !== 'all'
      ? selectedSubCategory !== 'all'
        ? `${getCatLabel(matchedCat) || (isAr ? 'التصنيف' : 'Category')} > ${matchedSub?.name || selectedSubCategory}`
        : getCatLabel(matchedCat) || (isAr ? 'التصنيف' : 'Category')
      : searchTerm
      ? `${isAr ? 'بحث' : 'Search'}: "${searchTerm}"`
      : isAr ? 'جميع المنتجات' : 'All Products';

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedSubCategory !== 'all' ? 1 : 0) +
    (selectedPriceRange !== 'all' ? 1 : 0) +
    (selectedRating !== 'all' ? 1 : 0);

  const priceOptions = [
    { val: 'all', label: isAr ? 'جميع الأسعار' : 'All Prices' },
    { val: '0-5', label: isAr ? 'أقل من ٥ د.ب' : 'Under 5 BHD' },
    { val: '5-15', label: isAr ? '٥ - ١٥ د.ب' : '5 - 15 BHD' },
    { val: '15-30', label: isAr ? '١٥ - ٣٠ د.ب' : '15 - 30 BHD' },
    { val: '30+', label: isAr ? 'أكثر من ٣٠ د.ب' : '30+ BHD' },
  ];

  const ratingOptions = [
    { val: '4', label: isAr ? '٤ نجوم وأعلى' : '4★ & above' },
    { val: '3', label: isAr ? '٣ نجوم وأعلى' : '3★ & above' },
    { val: 'all', label: isAr ? 'جميع التقييمات' : 'All Ratings' },
  ];

  const renderFilterContent = (isMobile = false) => (
    <div>
      {/* Filter Header with Clear All */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: '16px',
          borderBottom: '1px solid var(--border-color)',
          marginBottom: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <i className="fa-solid fa-sliders" style={{ color: '#FF6600', fontSize: '15px' }}></i>
          <h3 style={{ fontSize: '16px', fontWeight: '800', margin: 0, color: 'var(--text-color)' }}>
            {isAr ? 'تصفية المنتجات' : 'Filter Products'}
          </h3>
        </div>
        <button
          type="button"
          onClick={clearFilters}
          style={{
            background: 'none',
            border: 'none',
            color: '#FF6600',
            fontSize: '12px',
            fontWeight: '700',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          {isAr ? 'إعادة ضبط' : 'Clear All'}
        </button>
      </div>

      {/* Section: Category Selection */}
      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-color)', marginBottom: '12px' }}>
          {isAr ? 'الأقسام والتصنيفات' : 'Categories'}
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label
            className={`category-filter-option ${selectedCategory === 'all' ? 'selected' : ''}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '13px',
              padding: '8px 12px',
              borderRadius: '8px',
              cursor: 'pointer',
              background: selectedCategory === 'all' ? '#FFFFFF' : 'transparent',
              border: `1px solid ${selectedCategory === 'all' ? '#FF6600' : 'transparent'}`,
              color: selectedCategory === 'all' ? '#FF6600' : 'var(--text-color)',
              fontWeight: selectedCategory === 'all' ? '700' : '500',
              boxShadow: selectedCategory === 'all' ? '0 2px 6px rgba(255, 102, 0, 0.12)' : 'none',
              transition: 'all 0.2s ease',
            }}
          >
            <input
              type="radio"
              name={isMobile ? 'cat_filter_mobile' : 'cat_filter'}
              checked={selectedCategory === 'all'}
              onChange={() => handleSelectCategory('all')}
              style={{ position: 'absolute', opacity: 0, width: 0, height: 0, pointerEvents: 'none' }}
            />
            <span
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                backgroundColor: '#FFFFFF',
                border: selectedCategory === 'all' ? '2px solid #FF6600' : '2px solid #CBD5E1',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {selectedCategory === 'all' && (
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#FF6600' }} />
              )}
            </span>
            <span style={{ flex: 1 }}>
              {isAr ? 'جميع التصنيفات' : 'All Categories'} ({formatNumber(getCategoryCount('all'))})
            </span>
          </label>
          {categories.map((c) => (
            <label
              key={c.id}
              className={`category-filter-option ${selectedCategory === c.slug ? 'selected' : ''}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '13px',
                padding: '8px 12px',
                borderRadius: '8px',
                cursor: 'pointer',
                background: selectedCategory === c.slug ? '#FFFFFF' : 'transparent',
                border: `1px solid ${selectedCategory === c.slug ? '#FF6600' : 'transparent'}`,
                color: selectedCategory === c.slug ? '#FF6600' : 'var(--text-color)',
                fontWeight: selectedCategory === c.slug ? '700' : '500',
                boxShadow: selectedCategory === c.slug ? '0 2px 6px rgba(255, 102, 0, 0.12)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              <input
                type="radio"
                name={isMobile ? 'cat_filter_mobile' : 'cat_filter'}
                checked={selectedCategory === c.slug}
                onChange={() => handleSelectCategory(c.slug)}
                style={{ position: 'absolute', opacity: 0, width: 0, height: 0, pointerEvents: 'none' }}
              />
              <span
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  border: selectedCategory === c.slug ? '2px solid #FF6600' : '2px solid #CBD5E1',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {selectedCategory === c.slug && (
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#FF6600' }} />
                )}
              </span>
              <span style={{ flex: 1 }}>{getCatLabel(c)}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Section: Price Range */}
      <div style={{ marginBottom: '24px' }}>
        <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-color)', marginBottom: '12px' }}>
          {isAr ? 'نطاق السعر' : 'Price Range'}
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {priceOptions.map((p) => (
            <label
              key={p.val}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '13px',
                color: selectedPriceRange === p.val ? '#FF6600' : 'var(--text-color)',
                fontWeight: selectedPriceRange === p.val ? '700' : '500',
                cursor: 'pointer',
                padding: '6px 12px',
                borderRadius: '8px',
                background: selectedPriceRange === p.val ? '#FFFFFF' : 'transparent',
                border: `1px solid ${selectedPriceRange === p.val ? '#FF6600' : 'transparent'}`,
                boxShadow: selectedPriceRange === p.val ? '0 2px 6px rgba(255, 102, 0, 0.12)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              <input
                type="radio"
                name={isMobile ? 'price_filter_mobile' : 'price_filter'}
                checked={selectedPriceRange === p.val}
                onChange={() => setSelectedPriceRange(p.val)}
                style={{ position: 'absolute', opacity: 0, width: 0, height: 0, pointerEvents: 'none' }}
              />
              <span
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  border: selectedPriceRange === p.val ? '2px solid #FF6600' : '2px solid #CBD5E1',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {selectedPriceRange === p.val && (
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#FF6600' }} />
                )}
              </span>
              <span>{p.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Section: Rating */}
      <div style={{ marginBottom: '16px' }}>
        <h4 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text-color)', marginBottom: '12px' }}>
          {isAr ? 'تقييم العملاء' : 'Customer Rating'}
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {ratingOptions.map((r) => (
            <label
              key={r.val}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '13px',
                cursor: 'pointer',
                color: selectedRating === r.val ? '#FF6600' : 'var(--text-color)',
                fontWeight: selectedRating === r.val ? '700' : '500',
                padding: '6px 12px',
                borderRadius: '8px',
                background: selectedRating === r.val ? '#FFFFFF' : 'transparent',
                border: `1px solid ${selectedRating === r.val ? '#FF6600' : 'transparent'}`,
                boxShadow: selectedRating === r.val ? '0 2px 6px rgba(255, 102, 0, 0.12)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              <input
                type="radio"
                name={isMobile ? 'rating_filter_mobile' : 'rating_filter'}
                checked={selectedRating === r.val}
                onChange={() => setSelectedRating(r.val)}
                style={{ position: 'absolute', opacity: 0, width: 0, height: 0, pointerEvents: 'none' }}
              />
              <span
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  border: selectedRating === r.val ? '2px solid #FF6600' : '2px solid #CBD5E1',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {selectedRating === r.val && (
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#FF6600' }} />
                )}
              </span>
              <span style={{ color: '#F59E0B' }}>★</span>
              <span>{r.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: '1250px', margin: '0 auto', padding: '20px 15px 70px 15px' }} dir={isAr ? 'rtl' : 'ltr'}>
      <div
        className="catalog-layout-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '260px 1fr',
          gap: '30px',
          alignItems: 'start',
        }}
      >
        {/* Left Filter Sidebar (Desktop) */}
        <aside
          style={{
            background: '#FFF5EA',
            border: '1.5px solid #FFD8B3',
            borderRadius: '16px',
            padding: '24px 20px',
            boxShadow: '0 4px 16px rgba(255, 102, 0, 0.06)',
          }}
          className="pc-only filter-sidebar-box"
        >
          {renderFilterContent(false)}
        </aside>

        {/* Right Product Listing Area */}
        <div>
          {/* Header Row: Category Name + Total Count, Mobile Filter Button, & Sort Dropdown */}
          <div
            className="catalog-header-bar"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '20px',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div>
              <h1 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-color)', margin: '0 0 4px 0' }}>
                {currentCategoryTitle}
              </h1>
              <div style={{ fontSize: '13px', fontWeight: '700', color: '#FF6600' }}>
                {isAr
                  ? `الإجمالي: ${formatNumber(filteredProducts.length)} منتج`
                  : `Total: ${formatNumber(filteredProducts.length)} products`}
              </div>
            </div>

            {/* Right Controls: Mobile Filter Button + Sort by dropdown */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {/* Mobile Filter Button */}
              <button
                type="button"
                className="mobile-filter-trigger-btn"
                onClick={() => setIsMobileFilterOpen(true)}
                aria-label="Open Filters"
              >
                <i className="fa-solid fa-sliders"></i>
                <span>{isAr ? 'تصفية' : 'Filter'}</span>
                {activeFilterCount > 0 && (
                  <span className="mobile-filter-badge-count">{formatNumber(activeFilterCount)}</span>
                )}
              </button>

              {/* Sort by dropdown */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="pc-only" style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '600' }}>
                  {isAr ? 'الترتيب حسب:' : 'Sort by:'}
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)',
                    background: 'var(--card-bg)',
                    color: 'var(--text-color)',
                    fontSize: '13px',
                    outline: 'none',
                    cursor: 'pointer',
                    fontWeight: '600',
                  }}
                >
                  <option value="popular">{isAr ? 'الأكثر شعبية' : 'Popular'}</option>
                  <option value="newest">{isAr ? 'الأحدث أولاً' : 'Newest'}</option>
                  <option value="price_asc">{isAr ? 'السعر: من الأقل للأعلى' : 'Price: Low to High'}</option>
                  <option value="price_desc">{isAr ? 'السعر: من الأعلى للأقل' : 'Price: High to Low'}</option>
                </select>
              </div>

              {/* Show items per page */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span className="pc-only" style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '600' }}>
                  {isAr ? 'عرض:' : 'Show:'}
                </span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => setItemsPerPage(e.target.value === 'all' ? 'all' : e.target.value === 'auto' ? 'auto' : Number(e.target.value))}
                  style={{
                    padding: '8px 10px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)',
                    background: 'var(--card-bg)',
                    color: 'var(--text-color)',
                    fontSize: '13px',
                    outline: 'none',
                    cursor: 'pointer',
                    fontWeight: '600',
                  }}
                >
                  <option value="auto">{isAr ? 'تلقائي' : 'Auto'}</option>
                  <option value={12}>{formatNumber(12)}</option>
                  <option value={24}>{formatNumber(24)}</option>
                  <option value={48}>{formatNumber(48)}</option>
                  <option value="all">{isAr ? 'الكل' : 'All'}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active Filter Chips */}
          {activeFilterCount > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
                marginBottom: '16px',
              }}
            >
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>
                {isAr ? 'التصفيات الحالية:' : 'Active Filters:'}
              </span>
              {selectedCategory !== 'all' && (
                <span className="filter-chip">
                  {getCatLabel(categories.find((c) => c.slug?.toLowerCase() === selectedCategory.toLowerCase() || String(c.id) === String(selectedCategory))) || selectedCategory}
                  <button type="button" onClick={() => handleSelectCategory('all')}>×</button>
                </span>
              )}
              {selectedPriceRange !== 'all' && (
                <span className="filter-chip">
                  {priceOptions.find(p => p.val === selectedPriceRange)?.label || selectedPriceRange}
                  <button type="button" onClick={() => setSelectedPriceRange('all')}>×</button>
                </span>
              )}
              {selectedRating !== 'all' && (
                <span className="filter-chip">
                  {ratingOptions.find(r => r.val === selectedRating)?.label || selectedRating}
                  <button type="button" onClick={() => setSelectedRating('all')}>×</button>
                </span>
              )}

              {/* Subcategories under the active category shown before Clear All */}
              {selectedCategory !== 'all' && activeCategorySubcategories.length > 0 && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', margin: isAr ? '0 0 0 4px' : '0 4px 0 0' }}>
                    {isAr ? 'الأقسام الفرعية:' : 'Subcategories:'}
                  </span>
                  {activeCategorySubcategories.map((sub) => {
                    const isSelected =
                      selectedSubCategory.toLowerCase() === sub.slug.toLowerCase() ||
                      selectedSubCategory.toLowerCase() === sub.name.toLowerCase();
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => handleSelectSubCategory(isSelected ? 'all' : sub.slug)}
                        style={{
                          padding: '3px 10px',
                          borderRadius: '14px',
                          fontSize: '12px',
                          fontWeight: isSelected ? '700' : '600',
                          cursor: 'pointer',
                          border: isSelected ? '1.5px solid #FF6600' : '1px solid var(--border-color, #CBD5E1)',
                          background: isSelected ? '#FF6600' : 'var(--card-bg, #FFFFFF)',
                          color: isSelected ? '#FFFFFF' : 'var(--text-color, #334155)',
                          transition: 'all 0.15s ease',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          boxShadow: isSelected ? '0 2px 6px rgba(255, 102, 0, 0.2)' : 'none',
                        }}
                      >
                        <span>{sub.name}</span>
                        {isSelected && <span style={{ fontSize: '10px' }}>✕</span>}
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={clearFilters}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#FF6600',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  padding: '2px 6px',
                }}
              >
                {isAr ? 'إلغاء التصفية' : 'Clear All'}
              </button>
            </div>
          )}

          {/* Product Grid */}
          {loading && products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '28px', color: '#FF6600', marginBottom: '10px' }}></i>
              <p>{isAr ? 'جاري تحميل المنتجات...' : 'Loading products...'}</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '60px 20px',
                background: 'var(--card-bg)',
                borderRadius: '16px',
                border: '1px solid var(--border-color)',
              }}
            >
              <i className="fa-solid fa-box-open" style={{ fontSize: '36px', color: '#CBD5E1', marginBottom: '12px' }}></i>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-color)' }}>
                {isAr ? 'لم يتم العثور على أي منتج' : 'No products found'}
              </h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                {isAr ? 'يرجى تجربة كلمات بحث أخرى أو تغيير خيارات التصفية.' : 'Try adjusting your filters or search keywords.'}
              </p>
              <button
                onClick={clearFilters}
                style={{
                  marginTop: '12px',
                  padding: '8px 18px',
                  borderRadius: '8px',
                  background: '#FF6600',
                  color: '#fff',
                  border: 'none',
                  fontWeight: '700',
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                {isAr ? 'إعادة ضبط كل الخيارات' : 'Reset All Filters'}
              </button>
            </div>
          ) : (
            <>
              {paginatedProducts.length > 0 ? (
                <div
                  className="product-grid"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                    gap: '16px',
                    marginBottom: '35px',
                    opacity: loading ? 0.6 : 1,
                    transition: 'opacity 0.2s ease',
                  }}
                >
                  {paginatedProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              ) : (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '50px 20px',
                    background: 'var(--card-bg)',
                    borderRadius: '16px',
                    border: '1px solid var(--border-color)',
                    marginBottom: '35px',
                  }}
                >
                  <i className="fa-solid fa-box-open" style={{ fontSize: '36px', color: '#CBD5E1', marginBottom: '12px' }}></i>
                  <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-color)', marginBottom: '8px' }}>
                    {isAr
                      ? `الصفحة رقم ${formatNumber(currentPage)} لا تحتوي على منتجات`
                      : `Page ${currentPage} has no products`}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCurrentPage(1)}
                    style={{
                      padding: '8px 20px',
                      background: '#FF6600',
                      color: '#FFFFFF',
                      borderRadius: '8px',
                      border: 'none',
                      fontWeight: '700',
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    {isAr ? 'العودة للصفحة الأولى' : 'Back to Page 1'}
                  </button>
                </div>
              )}

              {/* Infinite-scroll sentinel (Auto mode): scrolling near the
                  bottom loads the next batch automatically. */}
              {itemsPerPage === 'auto' && visibleCount < filteredProducts.length && (
                <div ref={loadSentinelRef} style={{ textAlign: 'center', padding: '18px 0 4px', color: 'var(--text-muted)', fontSize: '13.5px' }}>
                  <i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '8px' }}></i>
                  {isAr ? 'جارٍ تحميل المزيد…' : 'Loading more products…'}
                </div>
              )}
              {itemsPerPage === 'auto' && visibleCount >= filteredProducts.length && (
                <div ref={loadSentinelRef} style={{ height: '1px' }} />
              )}

              {/* Numbered Pagination: Dynamic full range */}
              {itemsPerPage !== 'all' && itemsPerPage !== 'auto' && totalPages > 1 && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '8px', marginTop: '35px' }}>
                  {currentPage > 1 && (
                    <button
                      type="button"
                      onClick={() => handlePageChange(currentPage - 1)}
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)',
                        background: 'var(--card-bg)',
                        color: 'var(--text-color)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s',
                      }}
                      aria-label="Previous page"
                    >
                      <i className={`fa-solid ${isAr ? 'fa-chevron-right' : 'fa-chevron-left'}`} style={{ fontSize: '13px' }}></i>
                    </button>
                  )}

                  {getPageNumbers().map((page, idx) =>
                    page === '...' ? (
                      <span
                        key={`dots-${idx}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          minWidth: '28px',
                          height: '38px',
                          color: 'var(--text-muted)',
                          fontSize: '14px',
                          fontWeight: '700',
                          userSelect: 'none',
                        }}
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={page}
                        type="button"
                        onClick={() => handlePageChange(page)}
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '8px',
                          border: page === currentPage ? 'none' : '1px solid var(--border-color)',
                          background: page === currentPage ? '#FF6600' : 'var(--card-bg)',
                          color: page === currentPage ? '#FFFFFF' : 'var(--text-color)',
                          fontSize: '14px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          boxShadow: page === currentPage ? '0 2px 8px rgba(255, 102, 0, 0.25)' : 'none',
                          transition: 'all 0.2s',
                        }}
                      >
                        {formatNumber(page)}
                      </button>
                    )
                  )}

                  {currentPage < totalPages && (
                    <button
                      type="button"
                      onClick={() => handlePageChange(currentPage + 1)}
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)',
                        background: 'var(--card-bg)',
                        color: 'var(--text-color)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s',
                      }}
                      aria-label="Next page"
                    >
                      <i className={`fa-solid ${isAr ? 'fa-chevron-left' : 'fa-chevron-right'}`} style={{ fontSize: '13px' }}></i>
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer / Bottom Sheet */}
      {isMobileFilterOpen && (
        <div className="mobile-filter-drawer-overlay" onClick={() => setIsMobileFilterOpen(false)}>
          <div
            className="mobile-filter-drawer-content"
            onClick={(e) => e.stopPropagation()}
            dir={isAr ? 'rtl' : 'ltr'}
          >
            <div className="mobile-filter-drawer-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <i className="fa-solid fa-sliders" style={{ color: '#FF6600', fontSize: '16px' }}></i>
                <h3 style={{ fontSize: '17px', fontWeight: '800', margin: 0, color: 'var(--text-color)' }}>
                  {isAr ? 'تصفية المنتجات' : 'Filter Products'}
                </h3>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <button
                  type="button"
                  onClick={clearFilters}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#FF6600',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  {isAr ? 'إعادة ضبط' : 'Clear All'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="mobile-filter-close-btn"
                  aria-label="Close Filter"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            </div>

            <div className="mobile-filter-drawer-body">
              {renderFilterContent(true)}
            </div>

            <div className="mobile-filter-drawer-footer">
              <button
                type="button"
                className="mobile-filter-apply-btn"
                onClick={() => setIsMobileFilterOpen(false)}
              >
                {isAr
                  ? `تطبيق التصفية (${formatNumber(filteredProducts.length)} منتج)`
                  : `Apply Filters (${formatNumber(filteredProducts.length)} Products)`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
