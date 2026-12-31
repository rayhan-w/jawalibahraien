import './globals.css';
import { CartProvider } from '@/context/CartContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BottomNavWrapper from '@/components/BottomNavWrapper';
import SidebarDrawer from '@/components/SidebarDrawer';
import WishlistDrawer from '@/components/WishlistDrawer';
import Toast from '@/components/Toast';
import TrackingScripts from '@/components/TrackingScripts';
import db from '@/lib/db';
import { unstable_cache } from 'next/cache';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://jawalibahrain.com';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Jawaly Bahrain | Official Smartphones, Gadgets & Tech Accessories',
    template: '%s | Jawaly Bahrain',
  },
  description:
    'Buy 100% genuine smartphones, wireless earbuds, smartwatches, fast chargers, power banks, and accessories with official warranty and express delivery across Bahrain & GCC.',
  keywords: [
    'Jawaly Bahrain',
    'جوالي تليكوم البحرين',
    'Smartphones Bahrain',
    'Buy iPhone Bahrain',
    'Samsung Bahrain',
    'BenefitPay Online Shopping',
    'Original Tech Gadgets Bahrain',
    'Earbuds Manama',
    'Fast Cash on Delivery Bahrain',
  ],
  authors: [{ name: 'Jawaly Bahrain' }],
  creator: 'Jawaly Bahrain',
  publisher: 'Jawaly Bahrain',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'Jawaly Bahrain | Smartphones & Premium Gadgets',
    description:
      'Shop 100% genuine smartphones, audio gear, smartwatches, and tech accessories with fast express delivery in Bahrain.',
    url: SITE_URL,
    siteName: 'Jawaly Bahrain',
    images: [
      {
        url: `${SITE_URL}/logo.PNG`,
        width: 800,
        height: 600,
        alt: 'Jawaly Bahrain Official Store',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  icons: {
    icon: '/jawali-logo.svg',
    shortcut: '/jawali-logo.svg',
    apple: '/jawali-logo.svg',
  },
};

const getDomainVerification = unstable_cache(async () => {
  try {
    const [rows] = await db.query(
      "SELECT setting_value FROM settings WHERE setting_key = 'facebook_domain_verification'"
    );
    if (rows && rows.length > 0 && rows[0].setting_value?.trim()) {
      return rows[0].setting_value.trim();
    }
  } catch (e) {}
  return 'geq73wy8k8tnl26k28agvpb8usr4x6';
}, ['fb-domain-verification'], { revalidate: 3600 });

export default async function RootLayout({ children }) {
  const fbDomainVerification = await getDomainVerification();
  const storeName = 'Jawaly Bahrain';

  return (
    <html lang="en">
      <head>
        <meta name="facebook-domain-verification" content={fbDomainVerification} />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.6.0/css/all.min.css"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.6.0/css/all.min.css"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://checkout.tap.company" />
        <link rel="dns-prefetch" href="https://checkout.tap.company" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;800;900&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <CartProvider>
          <TrackingScripts />
          <Header storeName={storeName} />
          <SidebarDrawer storeName={storeName} />
          <WishlistDrawer />
          <Toast />
          <main style={{ flex: '1 0 auto', width: '100%', position: 'relative' }}>{children}</main>
          <Footer storeName={storeName} />
          <BottomNavWrapper />
        </CartProvider>
      </body>
    </html>
  );
}
