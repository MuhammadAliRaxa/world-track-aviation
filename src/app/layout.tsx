import type { Metadata, Viewport } from 'next';
import { Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import '../index.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-outfit',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});
import { HotelsProvider } from '../features/hotels/state/HotelsContext';
import { SITE_CONFIG } from '../config/site';
import { fetchGlobalSeo, extractGoogleVerificationCode, extractGaMeasurementId } from '../lib/seo';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export async function generateMetadata(): Promise<Metadata> {
  const globalSeo = await fetchGlobalSeo();
  const rawSiteName = globalSeo?.site_name;
  const siteName =
    rawSiteName && !/worldtracktravel/i.test(rawSiteName)
      ? rawSiteName
      : SITE_CONFIG.name;

  const gscCode = extractGoogleVerificationCode(
    globalSeo?.google_search_console_verification ||
    globalSeo?.google_search_console_tag
  );

  return {
    metadataBase: new URL(SITE_CONFIG.baseUrl),
    title: {
      default: globalSeo?.default_site_seo_title || SITE_CONFIG.defaultTitle,
      template: `%s | ${siteName}`,
    },
    description: globalSeo?.default_site_seo_description || SITE_CONFIG.defaultDescription,
    verification: gscCode
      ? {
          google: gscCode,
        }
      : undefined,
    openGraph: {
      type: 'website',
      locale: 'en_PK',
      url: SITE_CONFIG.baseUrl,
      siteName: siteName,
      title: globalSeo?.default_og_title || globalSeo?.default_site_seo_title || SITE_CONFIG.defaultTitle,
      description: globalSeo?.default_og_description || globalSeo?.default_site_seo_description || SITE_CONFIG.defaultDescription,
      images: [
        {
          url: globalSeo?.default_og_image || '/assets/world_track_logo.png',
          width: 1200,
          height: 630,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: globalSeo?.default_og_title || globalSeo?.default_site_seo_title || SITE_CONFIG.defaultTitle,
      description: globalSeo?.default_og_description || globalSeo?.default_site_seo_description || SITE_CONFIG.defaultDescription,
      images: [globalSeo?.default_og_image || '/assets/world_track_logo.png'],
    },
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: 'any' },
        { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
        { url: '/icon-512.png', type: 'image/png', sizes: '512x512' },
      ],
      apple: [
        { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
      ],
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const globalSeo = await fetchGlobalSeo();
  const gaId = extractGaMeasurementId(
    globalSeo?.google_analytics_tracking_code ||
    globalSeo?.google_analytics_id
  );
  const gscCode = extractGoogleVerificationCode(
    globalSeo?.google_search_console_verification ||
    globalSeo?.google_search_console_tag
  );

  return (
    <html lang="en" className={`${outfit.variable} ${plusJakarta.variable}`} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />
        <link rel="apple-touch-icon" href="/apple-icon.png" sizes="180x180" />
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <link rel="preconnect" href="https://admin.worldtracktravel.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://admin.worldtracktravel.com" />
        {gscCode && <meta name="google-site-verification" content={gscCode} />}
        {gaId && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            />
            <script
              id="google-analytics-init"
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}',{page_path:window.location.pathname});`,
              }}
            />
          </>
        )}
      </head>
      <body className="antialiased font-sans bg-white text-slate-900 min-h-screen" suppressHydrationWarning>
        <HotelsProvider>{children}</HotelsProvider>
      </body>
    </html>
  );
}
