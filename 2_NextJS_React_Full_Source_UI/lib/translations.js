// Bilingual Translation Dictionary (English & Arabic) with RTL support and Eastern Arabic Numerals

export const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicNumerals(numOrStr) {
  if (numOrStr === null || numOrStr === undefined) return '';
  const str = String(numOrStr);
  return str
    .replace(/[0-9]/g, (w) => ARABIC_DIGITS[+w])
    .replace(/\./g, '٫')
    .replace(/%/g, '٪');
}

export function formatPrice(amount, lang = 'en') {
  const num = Number(amount) || 0;
  const formattedNum = num.toFixed(3);
  if (lang === 'ar') {
    return `${toArabicNumerals(formattedNum)} د.ب`;
  }
  return `${formattedNum} BHD`;
}

export function formatNumber(numOrStr, lang = 'en') {
  if (lang === 'ar') {
    return toArabicNumerals(numOrStr);
  }
  return String(numOrStr ?? '');
}

export const translations = {
  en: {
    // Header & Navigation
    home: 'Home',
    all_products: 'All Products',
    offers: 'Offers & Deals',
    new_arrivals: 'New Arrivals',
    track_order: 'Track Order',
    brands: 'Brands',
    wishlist: 'Wishlist',
    cart: 'Cart',
    menu: 'Menu',
    search_placeholder: 'Search gadgets, models (e.g. iPhone, 45W, Buds, MagSafe...)',
    dark_mode: 'Dark Mode',
    light_mode: 'Light Mode',
    close: 'Close',
    about_us: 'About Us',
    contact_us: 'Contact Us',
    fast_checkout: 'Fast Checkout',
    language: 'Language',
    arabic: 'العربية',
    english: 'English',

    // Hero & Banners
    hero_badge: 'Smart Living • Premium Choice',
    hero_title: 'Your Premier Gadget & Smartphone Destination in Bahrain',
    hero_subtitle: 'Discover genuine smartphones, smart accessories, and cutting-edge tech with official warranty and ultra-fast express delivery.',
    shop_now: 'Shop Now',
    explore_categories: 'Browse Categories',

    // Categories
    featured_categories: 'Featured Categories',
    view_all: 'View All',

    // Product Card & Catalog
    featured_products: 'Featured Products',
    top_seller: 'Top Seller',
    flash_sale: 'Flash Sale Deals',
    new: 'New',
    sale: 'Sale',
    add_to_cart: 'Add to Cart',
    buy_now: 'Buy Now',
    stock_out: 'Out of Stock',
    in_stock: 'In Stock',
    views: 'views',
    currency: 'BHD',
    bdt_currency: '৳',
    sort_by: 'Sort By',
    price_low_high: 'Price: Low to High',
    price_high_low: 'Price: High to Low',
    filter_all: 'All',

    // Product Details
    brand: 'Brand',
    sku: 'SKU / Code',
    category: 'Category',
    quantity: 'Quantity',
    order_via_whatsapp: 'Order via WhatsApp',
    call_to_order: 'Call to Order',
    customer_reviews: 'Customer Reviews & Q&A',
    write_a_review: 'Leave a Review or Question',
    submit_review: 'Submit Review',
    official_warranty: '100% Genuine & Official Warranty',
    cash_on_delivery_guarantee: 'Cash on Delivery & Secure Online Payment',
    express_delivery: 'Same-day / 24h Express Delivery across Bahrain',

    // Cart & Checkout
    shopping_cart: 'Shopping Cart',
    cart_empty: 'Your cart is empty',
    continue_shopping: 'Continue Shopping',
    subtotal: 'Subtotal',
    delivery_charge: 'Delivery Charge',
    total: 'Total',
    checkout_title: 'Fast 1-Page Express Checkout',
    checkout_subtitle: 'No registration required. Complete your order in 30 seconds.',
    customer_info: 'Customer Information',
    full_name: 'Full Name',
    phone_number: 'Mobile Phone Number',
    select_country: 'Country / Region',
    select_governorate: 'Select Governorate / District',
    city_area: 'City / Area',
    detailed_address: 'Building, Road, Block / Detailed Address',
    delivery_zone: 'Delivery Zone',
    inside_capital: 'Capital & Muharraq (1.500 BHD)',
    outside_capital: 'Northern & Southern Governorates (2.500 BHD)',
    payment_method: 'Payment Method',
    special_notes: 'Special Delivery Instructions (Optional)',
    coupon_code: 'Promo / Coupon Code',
    apply_coupon: 'Apply',
    place_order: 'Confirm & Place Order',
    order_processing: 'Processing Order...',
    order_success_title: 'Order Placed Successfully!',
    order_number: 'Order Number',
    thank_you: 'Thank you for shopping with Jawali Telecom.',

    // Tracking
    track_your_order: 'Live Order Tracking',
    enter_order_or_phone: 'Enter Order Number (e.g. JAW-1001) or Phone',
    check_status: 'Check Status',
    status_pending: 'Order Received (Pending)',
    status_confirmed: 'Confirmed & Packing',
    status_in_courier: 'With Courier / In Transit',
    status_delivered: 'Delivered',
    status_cancelled: 'Cancelled',

    // Branches & Contact
    bahrain_branch: 'Jawali Telecom - Bahrain Main Showroom',
    bahrain_address: 'Shop 14, Commercial Center, Manama, Kingdom of Bahrain',
    bd_branch: 'Jawali Telecom - Ramganj Branch',
    bd_address: 'Bypass Road, In Front of Ramganj Tower, Ramganj, Lakshmipur, BD',
    hotline: 'Hotline / WhatsApp',
    email: 'Support Email',
    reviews: 'reviews',
    views_count: 'views',
    days: 'Days',
    hours: 'Hours',
    minutes: 'Mins',
    seconds: 'Secs',
    filter_by: 'Filter By',
    price_range: 'Price Range',
    active_filters: 'Active Filters',
    clear_all: 'Clear All',
    no_products: 'No products found in this category',
    items_count: 'items',
    all_categories: 'All Categories',
    total_payable: 'Total Amount',
  },
  ar: {
    // Header & Navigation
    home: 'الرئيسية',
    all_products: 'جميع المنتجات',
    offers: 'العروض والتخفيضات',
    new_arrivals: 'وصل حديثاً',
    track_order: 'تتبع طلبك',
    brands: 'العلامات التجارية',
    wishlist: 'المفضلة',
    cart: 'سلة المشتريات',
    menu: 'القائمة',
    search_placeholder: 'ابحث عن أي جهاز أو موديل (مثل: آيفون، شاحن 45W، سماعات...)',
    dark_mode: 'الوضع الليلي',
    light_mode: 'الوضع النهاري',
    close: 'إغلاق',
    about_us: 'من نحن',
    contact_us: 'اتصل بنا',
    fast_checkout: 'الدفع السريع',
    language: 'اللغة',
    arabic: 'العربية',
    english: 'English',

    // Hero & Banners
    hero_badge: 'حياة ذكية • اختيار مميز',
    hero_title: 'وجهتك الأولى للهواتف الذكية والإلكترونيات في البحرين',
    hero_subtitle: 'تسوق أحدث الهواتف الأصلية، الساعات، الإكسسوارات الفاخرة وبنوك الطاقة مع ضمان رسمي وتوصيل فائق السرعة.',
    shop_now: 'تسوق الآن',
    explore_categories: 'تصفح الأقسام',

    // Categories
    featured_categories: 'الأقسام المميزة',
    view_all: 'عرض الكل',

    // Product Card & Catalog
    featured_products: 'المنتجات المميزة',
    top_seller: 'الأكثر مبيعاً',
    flash_sale: 'عروض الفلاش الحصرية',
    new: 'جديد',
    sale: 'خصم',
    add_to_cart: 'أضف للسلة',
    buy_now: 'شراء فوري',
    stock_out: 'نفدت الكمية',
    in_stock: 'متوفر',
    views: 'مشاهدة',
    currency: 'د.ب',
    bdt_currency: '৳',
    sort_by: 'ترتيب حسب',
    price_low_high: 'السعر: من الأقل للأعلى',
    price_high_low: 'السعر: من الأعلى للأقل',
    filter_all: 'الكل',

    // Product Details
    brand: 'العلامة التجارية',
    sku: 'رمز المنتج',
    category: 'القسم',
    quantity: 'الكمية',
    order_via_whatsapp: 'طلب عبر واتساب',
    call_to_order: 'اتصال مباشر للطلب',
    customer_reviews: 'تقييمات وآراء العملاء',
    write_a_review: 'أضف تقييمك أو استفسارك',
    submit_review: 'إرسال التقييم',
    official_warranty: 'منتج أصلي ١٠٠٪ مع ضمان معتمد',
    cash_on_delivery_guarantee: 'دفع عند الاستلام وبوابات دفع إلكترونية آمنة',
    express_delivery: 'توصيل سريع بنفس اليوم أو خلال ٢٤ ساعة داخل البحرين',

    // Cart & Checkout
    shopping_cart: 'سلة المشتريات',
    cart_empty: 'سلة المشتريات فارغة حالياً',
    continue_shopping: 'متابعة التسوق',
    subtotal: 'المجموع الفرعي',
    delivery_charge: 'رسوم التوصيل',
    total: 'الإجمالي النهائي',
    checkout_title: 'الدفع السريع في صفحة واحدة',
    checkout_subtitle: 'بدون الحاجة لإنشاء حساب أو كلمة مرور، أكمل طلبك في ٣٠ ثانية فقط.',
    customer_info: 'بيانات العميل',
    full_name: 'الاسم بالكامل',
    phone_number: 'رقم الهاتف / الجوال',
    select_country: 'الدولة / المنطقة',
    select_governorate: 'اختر المحافظة / المنطقة',
    city_area: 'المدينة / المجمع',
    detailed_address: 'رقم المبنى، الطريق، المجمع / العنوان التفصيلي',
    delivery_zone: 'منطقة التوصيل',
    inside_capital: 'محافظة العاصمة والمحرق (١.٥٠٠ د.ب)',
    outside_capital: 'المحافظة الشمالية والجنوبية (٢.٥٠٠ د.ب)',
    payment_method: 'طريقة الدفع',
    special_notes: 'ملاحظات وتوجيهات خاصة للتوصيل (اختياري)',
    coupon_code: 'رمز القسيمة / كود الخصم',
    apply_coupon: 'تطبيق الخصم',
    place_order: 'تأكيد وإتمام الطلب الآن',
    order_processing: 'جاري تسجيل الطلب...',
    order_success_title: 'تم تسجيل طلبك بنجاح!',
    order_number: 'رقم الطلب',
    thank_you: 'شكراً لثقتكم واختياركم جوالي تليكوم.',

    // Tracking
    track_your_order: 'تتبع مسار شحنتك المباشر',
    enter_order_or_phone: 'أدخل رقم الطلب أو رقم الجوال',
    check_status: 'استعلام عن الشحنة',
    status_pending: 'تم استلام الطلب (قيد المراجعة)',
    status_confirmed: 'تم التأكيد وجاري التجهيز',
    status_in_courier: 'مع مندوب التوصيل / في الطريق',
    status_delivered: 'تم التوصيل بنجاح',
    status_cancelled: 'تم الإلغاء',

    // Branches & Contact
    bahrain_branch: 'جوالي تليكوم - الفرع الرئيسي في مملكة البحرين',
    bahrain_address: 'محل ١٤، الحي التجاري، المنامة، مملكة البحرين',
    bd_branch: 'جوالي تليكوم - فرع رامغانج',
    bd_address: 'طريق البايباس، أمام برج رامغانج، لاكشميبور، بنغلاديش',
    hotline: 'الخط الساخن / واتساب',
    email: 'البريد الإلكتروني للدعم',
    reviews: 'تقييم',
    views_count: 'مشاهدة',
    days: 'يوم',
    hours: 'ساعة',
    minutes: 'دقيقة',
    seconds: 'ثانية',
    filter_by: 'تصفية المنتجات',
    price_range: 'نطاق السعر',
    active_filters: 'التصفيات الحالية',
    clear_all: 'مسح الكل',
    no_products: 'لا توجد منتجات متوفرة حالياً في هذا القسم',
    items_count: 'منتجات',
    all_categories: 'جميع الأقسام والتصنيفات',
    total_payable: 'المبلغ الإجمالي المستحق',
  }
};
