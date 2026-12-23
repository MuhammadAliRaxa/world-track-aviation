import type { Metadata } from 'next';
import { unstable_cache } from 'next/cache';
import { buildMetadata, fetchPageSeo, fetchGlobalSeo } from '@/lib/seo';
import { JsonLdScript } from '@/lib/jsonld';
import { umrahService } from '@/services/umrah.service';
import { hotelService } from '@/services/hotel.service';
import { visaService } from '@/services/visa.service';
import { tourService } from '@/services/tour.service';
import { blogService } from '@/services/blog.service';
import { HomePage } from '@/shared/components/HomePage';

export const revalidate = 60;

const getCachedHomeCatalog = unstable_cache(
  async () => {
    const [hotels, hotelLookups, visaLookups, groupUmrahLookups, umrahPackages, visas, tours, blogs] = await Promise.allSettled([
      hotelService.getHotels(),
      hotelService.getHotelLookups(),
      visaService.getVisaLookups(),
      umrahService.getGroupUmrahLookups(),
      umrahService.getUmrahPackages(),
      visaService.getVisas(),
      tourService.getTours(),
      blogService.getBlogs(),
    ]);
    return {
      hotels: hotels.status === 'fulfilled' ? hotels.value : [],
      hotelLookups: hotelLookups.status === 'fulfilled' ? hotelLookups.value : null,
      visaLookups: visaLookups.status === 'fulfilled' ? visaLookups.value : null,
      groupUmrahLookups: groupUmrahLookups.status === 'fulfilled' ? groupUmrahLookups.value : null,
      umrahPackages: umrahPackages.status === 'fulfilled' ? umrahPackages.value : [],
      visas: visas.status === 'fulfilled' ? visas.value : [],
      tours: tours.status === 'fulfilled' ? tours.value : [],
      blogs: blogs.status === 'fulfilled' ? blogs.value : [],
    };
  },
  ['home-initial-catalog'],
  { revalidate: 120, tags: ['home-data'] },
);

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    pageKey: 'home',
    canonicalPath: 'https://worldtracktravel.com/',
    fallbackTitle: 'World Track Aviation - Travel Agency in Islamabad | Umrah, Visas & Flights',
    fallbackDescription:
      'World Track Aviation is an IATA-accredited travel agency in Islamabad offering Umrah packages, visa assistance, flight & hotel bookings across Pakistan.',
  });
}

/**
 * Home page — Server Component.
 * Fetches lookups and hotels on the server (SSR), while all other catalog
 * sections (Umrah packages, Visas, Tours, Blogs, Team, Testimonials) load
 * on the client side and appear in the browser's Network tab.
 */
export default async function Page() {
  const [catalog, pageSeo, globalSeo] = await Promise.allSettled([
    getCachedHomeCatalog(),
    fetchPageSeo('home'),
    fetchGlobalSeo(),
  ]);

  const homeCatalog = catalog.status === 'fulfilled' ? catalog.value : null;
  const pSeo = pageSeo.status === 'fulfilled' ? pageSeo.value : null;
  const gSeo = globalSeo.status === 'fulfilled' ? globalSeo.value : null;

  const homeSchema =
    pSeo?.seo?.custom_schema_json ||
    (gSeo as any)?.custom_schema_json ||
    gSeo?.organization_schema ||
    (gSeo as any)?.default_schema_json;

  if (homeSchema && typeof homeSchema === 'object') {
    const currentHomeName = String((homeSchema as any).name || '');
    if (/worldtracktravel/i.test(currentHomeName)) {
      (homeSchema as any).name = 'World Track Aviation';
    }
  }

  let websiteSchema =
    gSeo?.website_schema ||
    (gSeo as any)?.website_schema_json ||
    (gSeo as any)?.default_website_schema_json;

  if (!websiteSchema) {
    websiteSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': 'https://worldtracktravel.com/#website',
      name: 'World Track Aviation',
      alternateName: ['World Track', 'World Track Aviation & Tourism'],
      url: 'https://worldtracktravel.com/',
    };
  } else if (typeof websiteSchema === 'object' && websiteSchema !== null) {
    const currentName = String((websiteSchema as any).name || '');
    if (!currentName || /worldtracktravel/i.test(currentName)) {
      (websiteSchema as any).name = 'World Track Aviation';
    }
  }

  const schemasToRender = [homeSchema, websiteSchema].filter(Boolean);

  return (
    <>
      {schemasToRender.length > 0 && <JsonLdScript schema={schemasToRender as any} />}
      <HomePage
        h1={pSeo?.h1_heading || pSeo?.seo?.h1_heading}
        initialHotels={homeCatalog?.hotels ?? []}
        initialHotelLookups={homeCatalog?.hotelLookups ?? null}
        initialVisaLookups={homeCatalog?.visaLookups ?? null}
        initialGroupUmrahLookups={homeCatalog?.groupUmrahLookups ?? null}
        initialUmrahPackages={homeCatalog?.umrahPackages ?? []}
        initialVisas={homeCatalog?.visas ?? []}
        initialTours={homeCatalog?.tours ?? []}
        initialBlogs={homeCatalog?.blogs ?? []}
        initialTeam={null}
        initialReviews={[]}
      />
    </>
  );
}
