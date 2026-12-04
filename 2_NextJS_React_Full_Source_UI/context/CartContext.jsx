'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  translations,
  formatPrice as libFormatPrice,
  formatNumber as libFormatNumber,
  toArabicNumerals,
} from '@/lib/translations';
import { trackEvent } from '@/lib/track';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [theme, setTheme] = useState('light');
  const [lang, setLang] = useState('en'); // 'en' or 'ar'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Initialize from LocalStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('jawali_cart');
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedWishlist = localStorage.getItem('jawali_wishlist');
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

      const savedTheme = localStorage.getItem('theme');
      if (savedTheme) {
        setTheme(savedTheme);
        applyTheme(savedTheme);
      }

      const savedLang = localStorage.getItem('jawali_lang') || 'en';
      setLang(savedLang);
      document.documentElement.lang = savedLang;
      document.documentElement.dir = savedLang === 'ar' ? 'rtl' : 'ltr';
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, []);

  // Save cart changes
  useEffect(() => {
    try {
      localStorage.setItem('jawali_cart', JSON.stringify(cart));
    } catch (e) {}
  }, [cart]);

  // Save wishlist changes
  useEffect(() => {
    try {
      localStorage.setItem('jawali_wishlist', JSON.stringify(wishlist));
    } catch (e) {}
  }, [wishlist]);

  // The dark CSS in globals.css is keyed on body.dark-theme and
  // [data-theme='dark'] — apply the theme in exactly those terms.
  const applyTheme = (t) => {
    try {
      const isDark = t === 'dark';
      document.documentElement.classList.toggle('dark', isDark);
      document.documentElement.setAttribute('data-theme', t);
      if (document.body) document.body.classList.toggle('dark-theme', isDark);
    } catch (e) {}
  };

  // Toggle Theme
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    try {
      localStorage.setItem('theme', nextTheme);
    } catch (e) {}
    applyTheme(nextTheme);
  };

  // Re-apply after every render commit: a state-driven re-render can wipe
  // the imperatively-added body class, which made the first light→dark
  // switch appear to do nothing until a reload.
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Toggle Language between English and Arabic
  const setLanguage = (newLang) => {
    setLang(newLang);
    try {
      localStorage.setItem('jawali_lang', newLang);
      document.documentElement.lang = newLang;
      document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    } catch (e) {}
  };

  const toggleLanguage = () => {
    const nextLang = lang === 'en' ? 'ar' : 'en';
    setLanguage(nextLang);
  };

  // Show Toast
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Cart Operations
  const addToCart = (product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { ...product, quantity }];
    });
    trackEvent('add_to_cart', {
      ecommerce: {
        currency: 'BHD',
        value: (Number(product.price) || 0) * quantity,
        items: [
          {
            item_id: String(product.id),
            item_name: product.title,
            price: Number(product.price) || 0,
            quantity,
          },
        ],
      },
    });
    showToast(lang === 'ar' ? `✓ تمت إضافة "${product.title_ar || product.title}" إلى السلة` : `✓ Added "${product.title}" to cart`);
  };

  const removeFromCart = (id) => {
    const item = cart.find((i) => i.id === id);
    setCart((prev) => prev.filter((i) => i.id !== id));
    if (item) {
      trackEvent('remove_from_cart', {
        ecommerce: {
          currency: 'BHD',
          value: (Number(item.price) || 0) * (Number(item.quantity ?? item.qty) || 1),
          items: [item],
        },
      });
    }
  };

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => setCart([]);

  // Wishlist Operations
  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
        showToast(lang === 'ar' ? 'تم الحذف من المفضلة' : 'Removed from wishlist');
        return prev.filter((item) => item.id !== product.id);
      } else {
        showToast(lang === 'ar' ? 'تمت الإضافة إلى المفضلة' : 'Added to wishlist');
        return [...prev, product];
      }
    });
  };

  const isInWishlist = (id) => wishlist.some((item) => item.id === id);

  // Cart Metrics
  const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * (item.quantity || 1),
    0
  );

  // Helper translation function
  const t = (key) => {
    const dict = translations[lang] || translations.en;
    return dict[key] || translations.en[key] || key;
  };

  const formatPrice = (amount) => libFormatPrice(amount, lang);
  const formatNumber = (val) => libFormatNumber(val, lang);

  return (
    <CartContext.Provider
      value={{
        cart,
        totalItems,
        subtotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        wishlist,
        toggleWishlist,
        isInWishlist,
        theme,
        toggleTheme,
        lang,
        setLanguage,
        toggleLanguage,
        t,
        formatPrice,
        formatNumber,
        toArabicNumerals,
        isSidebarOpen,
        setIsSidebarOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
