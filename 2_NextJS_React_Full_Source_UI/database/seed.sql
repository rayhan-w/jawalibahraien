-- Jawali Telecom Bahrain — seed data matching lib/db.js mock values
USE jawalitelecom;

INSERT INTO settings (setting_key, setting_value) VALUES
('store_name', 'Jawali Telecom Bahrain'),
('store_name_ar', 'جوالي تليكوم البحرين'),
('phone', '+973 3398 9339'),
('whatsapp', '+973 3398 9339'),
('email', 'info@jawalibahrain.com'),
('address', 'Shop 14, Commercial District, Manama, Kingdom of Bahrain'),
('address_ar', 'محل ١٤، الحي التجاري، المنامة، مملكة البحرين'),
('branch_bd', 'Bypass Road, In Front of Ramganj Tower, Ramganj, Lakshmipur'),
('delivery_inside', '1.500'),
('delivery_outside', '2.500'),
('currency', 'BHD'),
('currency_ar', 'د.ب'),
('facebook_domain_verification', 'gyszsdxnwydqp47omymsfwg0k06r5g')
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
