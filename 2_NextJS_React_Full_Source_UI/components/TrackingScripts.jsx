'use client';

import { useEffect, useState, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';

export default function TrackingScripts() {
  const [config, setConfig] = useState({
    gtm_id: '',
    ga4_id: '',
    pixel_id: '',
    browser_events_enabled: true,
  });
  const pathname = usePathname();
  const lastPath = useRef('');

  useEffect(() => {
    window.dataLayer = window.dataLayer || [];
  }, []);

  useEffect(() => {
    fetch('/api/tracking-config')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          setConfig({
            gtm_id: json.data.gtm_id ? String(json.data.gtm_id).trim() : '',
            ga4_id: json.data.ga4_id ? String(json.data.ga4_id).trim() : '',
            pixel_id: json.data.pixel_id ? String(json.data.pixel_id).trim() : '',
            browser_events_enabled: json.data.browser_events_enabled !== false,
          });
        }
      })
      .catch((err) => console.debug('Failed to load tracking config:', err));
  }, []);

  // Track PageView on route change for SPA navigation
  useEffect(() => {
    if (!pathname) return;
    if (config.browser_events_enabled === false) return;
    if (lastPath.current === '') {
      // First mount is already tracked by the init scripts
      lastPath.current = pathname;
      return;
    }
    if (pathname === lastPath.current) return;
    lastPath.current = pathname;

    if (typeof window !== 'undefined') {
      if (config.pixel_id && window.fbq) {
        window.fbq('track', 'PageView');
      }
      if (config.gtm_id || config.ga4_id) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: 'page_view', page_path: pathname });
      }
    }
  }, [pathname, config]);

  if (config.browser_events_enabled === false) return null;
  if (!config.gtm_id && !config.ga4_id && !config.pixel_id) return null;

  return (
    <>
      {/* Google Tag Manager */}
      {config.gtm_id && (
        <>
          <Script
            id="gtm-init"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer','${config.gtm_id}');
              `,
            }}
          />
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${config.gtm_id}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        </>
      )}

      {/* Google Analytics 4 (GA4) — only when GTM is not configured */}
      {!config.gtm_id && config.ga4_id && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${config.ga4_id}`}
            strategy="afterInteractive"
          />
          <Script
            id="ga4-init"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${config.ga4_id}', {
                  page_path: window.location.pathname,
                });
              `,
            }}
          />
        </>
      )}

      {/* Meta Pixel */}
      {config.pixel_id && (
        <Script
          id="fb-pixel-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window, document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init', '${config.pixel_id}');fbq('track', 'PageView');`,
          }}
        />
      )}
    </>
  );
}
