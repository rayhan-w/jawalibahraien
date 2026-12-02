-- Jawali Telecom Bahrain — seed data matching lib/db.js mock values

INSERT INTO settings (setting_key, setting_value) VALUES
('store_name', 'Jawali Telecom Bahrain'),
('store_name_ar', 'جوالي تليكوم البحرين'),
('phone', '+973 1767 0616'),
('whatsapp', '+973 6630 9605'),
('email', 'Jawaly.wll@gmail.com'),
('address', 'Arad, Avenue 29, Restaurant Road, Bahrain'),
('address_ar', 'عراد، شارع 29، طريق المطاعم، مملكة البحرين'),
('branch_bd', 'Bypass Road, In Front of Ramganj Tower, Ramganj, Lakshmipur'),
('delivery_inside', '1.500'),
('delivery_outside', '2.500'),
('currency', 'BHD'),
('currency_ar', 'د.ب'),
('facebook_domain_verification', 'geq73wy8k8tnl26k28agvpb8usr4x6'),
('delivery_zones', '[{"name":"Manama","name_ar":"المنامة","charge":1.5},{"name":"Muharraq","name_ar":"المحرق","charge":2},{"name":"Riffa","name_ar":"الرفاع","charge":2},{"name":"Other Areas","name_ar":"مناطق أخرى","charge":2.5}]'),
('announcement_enabled', 'false'),
('announcement_text', ''),
('announcement_text_ar', ''),
('tracking_gtm_id', ''),
('tracking_ga4_id', ''),
('tracking_ga4_api_secret', ''),
('tracking_pixel_id', ''),
('tracking_capi_token', ''),
('tracking_test_event_code', ''),
('tracking_browser_enabled', 'true'),
('tracking_server_enabled', 'false')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);

INSERT INTO categories (id, name, name_ar, slug, icon, sort_order) VALUES
(1, 'Smartphones', 'الهواتف الذكية', 'phone', 'fa-mobile-screen-button', 1),
(2, 'Wireless Earbuds', 'سماعات لاسلكية', 'earbuds-audio', 'fa-headphones', 2),
(3, 'Smartwatches', 'ساعات ذكية', 'smartwatches-bands', 'fa-clock', 3),
(4, 'Power Banks', 'بنوك الطاقة', 'power-banks-magsafe', 'fa-battery-full', 4),
(5, 'Fast Chargers', 'شواحن سريعة', 'chargers-cables', 'fa-plug', 5),
(6, 'Sunglasses', 'نظارات شمسية', 'sunglasses-smart-glasses', 'fa-glasses', 6),
(7, 'Cases & Covers', 'كفرات وحماية', 'cover', 'fa-shield-halved', 7),
(8, 'Car Accessories', 'إكسسوارات سيارات', 'car-accessories', 'fa-car', 8),
(9, 'Camera & Drones', 'كاميرات وطائرات درون', 'camera-photography', 'fa-camera', 9),
(10, 'Gaming Gear', 'ملحقات الألعاب', 'computer-gaming', 'fa-gamepad', 10)
ON DUPLICATE KEY UPDATE name = VALUES(name), name_ar = VALUES(name_ar), icon = VALUES(icon), sort_order = VALUES(sort_order);

-- Card method is INACTIVE (0) until a real payment gateway is connected.
INSERT INTO payment_methods (id, name, name_ar, code, type, icon, logo, is_active, account_number, iban, instructions, instructions_ar, fee_type, fee_amount) VALUES
('benefit_pay', 'BenefitPay (بنفت بي)', 'بنفت بي (BenefitPay)', 'benefitpay', 'mobile_wallet', 'fa-qrcode', '/benefitpay.png', 1, '+973 33989339', '', 'Open your BenefitPay app, send payment to the official mobile number or scan QR, and enter the reference number.', 'افتح تطبيق بنفت بي وأرسل المبلغ إلى رقم جوالي تليكوم الرسمي أو امسح الباركود وأدخل رقم العملية.', 'none', 0),
('cod', 'Cash on Delivery (الدفع عند الاستلام)', 'الدفع نقداً عند الاستلام (COD)', 'cod', 'cod', 'fa-hand-holding-dollar', '/cod-logo.svg', 1, '', '', 'Pay in cash directly to the courier agent when your package is delivered to your doorstep.', 'ادفع المبلغ نقداً لمندوب التوصيل عند استلام طلبك عند باب منزلك.', 'none', 0),
('credit_card', 'Debit & Credit Cards (Visa / Mastercard)', 'بطاقات مدى والائتمان (فيزا / ماستركارد)', 'card', 'gateway', 'fa-credit-card', '/online card.jpg', 0, 'Online Secure 3D Payment', '', 'Online card payment is not yet activated. Please use BenefitPay, STC Pay, or Cash on Delivery.', 'ادفع بأمان تام عبر بطاقتك الائتمانية أو بطاقة الخصم المباشر بحماية وتشفير عالي.', 'none', 0),
('stc_pay', 'STC Pay Bahrain', 'إس تي سي باي البحرين', 'stcpay', 'mobile_wallet', 'fa-wallet', '/stcpay.png', 1, '+973 33989339', '', 'Transfer through STC Pay wallet directly to our merchant number.', 'قم بالتحويل عبر محفظة STC Pay إلى رقم التاجر المعتمد.', 'none', 0),
('bkash_nagad', 'bKash / Nagad (Bangladesh Branch Orders)', 'بيكاش / نقد (لطلبات فرع بنغلاديش)', 'bdt_wallet', 'mobile_wallet', 'fa-money-bill-transfer', '/bkash-Logo.png', 0, '01339893391 (Personal)', '', 'Send money to our official bKash/Nagad personal number and enter your TrxID below.', 'أرسل المبلغ إلى رقم بيكاش أو نقد الشخصي وأدخل رقم المعاملة أدناه.', 'none', 0)
ON DUPLICATE KEY UPDATE name = VALUES(name), is_active = VALUES(is_active), account_number = VALUES(account_number), iban = VALUES(iban), instructions = VALUES(instructions);

INSERT INTO sub_categories (id, category_id, name, name_ar, slug, sort_order) VALUES
(1, 1, 'iPhone & iOS', 'آيفون و آي أو إس', 'iphone', 1),
(2, 1, 'Samsung Galaxy', 'سامسونج جالكسي', 'samsung', 2),
(3, 2, 'TWS Wireless Earbuds', 'سماعات بلوتوث لاسلكية', 'earbuds-audio', 3),
(4, 4, 'Solar & Heavy Power Banks', 'شواحن شمسية وسعات ضخمة', 'solar-power-banks', 4),
(5, 5, 'Fast PD Wall Chargers', 'شواحن جدارية سريعة', 'wall-chargers', 5),
(6, 8, 'MagSafe Car Mounts', 'حوامل سيارات ماج سيف', 'magsafe-car-holders', 6),
(7, 10, 'Gaming Mobile Triggers & Coolers', 'أزرار ومبردات ألعاب الجوال', 'gaming-accessories', 7)
ON DUPLICATE KEY UPDATE name = VALUES(name), name_ar = VALUES(name_ar), category_id = VALUES(category_id), sort_order = VALUES(sort_order);

INSERT INTO coupons (id, code, discount_type, discount_value, min_spend, is_active) VALUES
(1, 'JAWALI10', 'percentage', 10, 10, 1),
(2, 'BAHRAIN5', 'flat', 5, 25, 1),
(3, 'WELCOME', 'flat', 2, 5, 1)
ON DUPLICATE KEY UPDATE discount_type = VALUES(discount_type), discount_value = VALUES(discount_value), min_spend = VALUES(min_spend), is_active = VALUES(is_active);

-- Products (same 8 as the app fallback catalog)
INSERT INTO products (id, title, title_ar, brand, price, old_price, stock, badge, image, rating, reviews_count, category_id, sub_category, is_featured, is_bestseller, is_new, is_active, sort_order, views, description, description_ar) VALUES
(900023, 'Coolshark Cooling Game Controller for Mobile (JK02)', 'مقبض ألعاب تبريد كول شارك للهواتف الذكية (JK02)', 'Coolshark', 18.5, 22.0, 35, 'New', 'https://jawalitelecombd.com/api/products/900023/image', 4.8, 77, 10, 'gaming-accessories', 1, 1, 1, 1, 1, 142, 'Ultra-fast semiconductor cooling gaming controller compatible with iOS and Android devices.', 'مقبض ألعاب تبريد فائق السرعة بتقنية أشباه الموصلات متوافق مع أجهزة آبل وأندرويد.'),
(870019, 'Porodo 20000mAh Solar Power Bank | Hand Crank & 4 Solar Panels 20W PD', 'بنك طاقة شمسي بورودو 20000 مللي أمبير | شحن يدوي و 4 ألواح شمسية 20 واط', 'Porodo', 39.9, 45.0, 20, '-12%', 'https://jawalitelecombd.com/api/products/870019/image', 4.9, 63, 4, 'solar-power-banks', 1, 1, 0, 1, 2, 318, 'Rugged outdoor solar power bank with built-in flashlight, hand crank dynamo, and 20W Power Delivery.', 'شاحن متنقل متين للرحلات الخارجية مزود بإضاءة كشاف ومولد يدوي وألواح طاقة شمسية وشحن سريع 20 واط.'),
(960148, 'BRAVE MagSafe Car Phone Holder with Vacuum Suction (BHL-55)', 'حامل هاتف للسيارة ماج سيف بريف بتقنية الشفط الفراغي (BHL-55)', 'BRAVE', 7.9, 9.5, 40, '-16%', 'https://jawalitelecombd.com/api/products/960148/image', 4.8, 120, 8, 'magsafe-car-holders', 1, 1, 1, 1, 3, 205, 'Powerful electromagnetic vacuum suction car mount with ultra-strong N52 MagSafe magnets.', 'قاعدة تثبيت للهاتف بالسيارة بتقنية التثبيت الفراغي ومغناطيس ماج سيف قوي N52.'),
(960128, 'Porodo Dual Output Transparent Quick Charger PD 20W + QC 18W UK', 'شاحن بورودو سريع شفاف بمنفذين PD 20W + QC 18W ثلاثي', 'Porodo', 7.5, 8.9, 50, '-15%', 'https://jawalitelecombd.com/api/products/960128/image', 4.7, 89, 5, 'wall-chargers', 1, 0, 1, 1, 4, 184, 'Futuristic transparent casing with dual output Power Delivery and Quick Charge technology.', 'شاحن جداري بتصميم شفاف مستقبلي يدعم الشحن السريع وتقنية تنظيم الحرارة الذكية.'),
(960125, 'Tempguard 1200ml Thermal Travel Mug BT-03WH White', 'كوب حافظ للحرارة تمب جارد 1200 مل للسفر والسيارة أبيض', 'Tempguard', 15.0, 18.0, 25, '-17%', 'https://jawalitelecombd.com/api/products/960125/image', 4.8, 45, 1, 'travel-essentials', 1, 0, 0, 1, 5, 110, 'Double-walled vacuum insulated stainless steel tumbler keeps drinks cold 24h and hot 12h.', 'كوب حراري ستانلس ستيل عازل مزدوج يحفظ المشروبات باردة لمدة 24 ساعة وساخنة 12 ساعة.'),
(960014, 'Porodo Power Boost 50000mAh Power Bank with Retractable Type-C Cable', 'بنك طاقة بورودو باور بوست 50000 مللي أمبير مع سلك تايب سي مدمج قابل للسحب', 'Porodo', 16.5, 19.9, 30, 'New', 'https://jawalitelecombd.com/api/products/960014/image', 4.9, 140, 4, 'regular-power-banks', 1, 1, 1, 1, 6, 420, 'Massive capacity battery station with digital LED display, multiple ports and retractable cable.', 'محطة شحن هائلة بسعة 50000 مللي أمبير مع شاشة رقمية وسلك شحن مدمج قابل للسحب.'),
(990001, 'Apple iPhone 16 Pro Max 256GB - Desert Titanium', 'آبل آيفون 16 برو ماكس 256 جيجابايت - تيتانيوم صحراوي', 'Apple', 495.0, 520.0, 15, 'Flagship', 'https://pisces.bbystatic.com/image2/BestBuy_US/images/products/eeae4c8e-025e-49cc-8e56-5e0633fc0c58.jpg', 5.0, 210, 1, 'iphone', 1, 1, 1, 1, 7, 890, 'Grade A brand new official Apple iPhone 16 Pro Max with A18 Pro chip and 48MP Fusion camera system.', 'هاتف آبل آيفون 16 برو ماكس الأصلي الجديد بالكامل مع معالج A18 Pro وكاميرا متطورة 48 ميجابكسل.'),
(990002, 'Samsung Galaxy S24 Ultra 5G 256GB - Titanium Gray', 'سامسونج جالكسي S24 ألترا 5G سعة 256 جيجابايت - رمادي تيتانيوم', 'Samsung', 440.0, 475.0, 18, 'Best AI', 'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s24-ultra-5g-sm-s928-0.jpg', 4.9, 175, 1, 'samsung', 1, 1, 1, 1, 8, 740, 'Galaxy AI is here. 200MP camera, built-in S Pen, and titanium frame protection.', 'قوة الذكاء الاصطناعي مع سامسونج جالكسي S24 ألترا، كاميرا 200 ميجابكسل وقلم S-Pen مدمج.')
ON DUPLICATE KEY UPDATE title = VALUES(title), title_ar = VALUES(title_ar), brand = VALUES(brand), price = VALUES(price), old_price = VALUES(old_price), stock = VALUES(stock), badge = VALUES(badge), image = VALUES(image), rating = VALUES(rating), reviews_count = VALUES(reviews_count), category_id = VALUES(category_id), sub_category = VALUES(sub_category), is_featured = VALUES(is_featured), is_bestseller = VALUES(is_bestseller), is_new = VALUES(is_new), is_active = VALUES(is_active), sort_order = VALUES(sort_order), description = VALUES(description), description_ar = VALUES(description_ar);

-- Homepage banner
INSERT INTO banners (id, title, title_ar, subtitle, subtitle_ar, badge, badge_ar, image, link, button_text, button_text_ar, is_active, sort_order) VALUES
(1, 'Smartphones & Premium Gadgets in Bahrain', 'أحدث الهواتف الذكية والأجهزة التقنية في البحرين', 'Official warranty, fastest delivery across Bahrain & GCC, and best price guarantee.', 'ضمان رسمي، أسرع توصيل لجميع مناطق البحرين والخليج، وأفضل سعر مضمون.', 'Jawali Exclusive', 'حصريات جوالي', 'https://jawalitelecombd.com/api/banners/1/image', '/products', 'Shop Now', 'تسوق الآن', 1, 1)
ON DUPLICATE KEY UPDATE title = VALUES(title), title_ar = VALUES(title_ar), subtitle = VALUES(subtitle), subtitle_ar = VALUES(subtitle_ar), badge = VALUES(badge), badge_ar = VALUES(badge_ar), image = VALUES(image), link = VALUES(link), button_text = VALUES(button_text), button_text_ar = VALUES(button_text_ar), is_active = VALUES(is_active), sort_order = VALUES(sort_order);

-- Brands (logos are uploaded later from Admin → Brands; INSERT IGNORE in
-- setup means re-running setup never overwrites an uploaded logo)
INSERT INTO brands (id, name, name_ar, slug, sort_order, is_active) VALUES
(1, 'Samsung', 'سامسونج', 'samsung', 1, 1),
(2, 'Apple', 'آبل', 'apple', 2, 1),
(3, 'Anker', 'أنكر', 'anker', 3, 1),
(4, 'Porodo', 'بورودو', 'porodo', 4, 1),
(5, 'Green Lion', 'جرين ليون', 'green-lion', 5, 1),
(6, 'Generic', 'عام', 'generic', 6, 1);
