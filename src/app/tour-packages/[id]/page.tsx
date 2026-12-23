import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { buildMetadata } from '@/lib/seo';
import { tourService } from '@/services';
import { TourDetailPage } from '@/features/holidays/components/TourDetailPage';

import { JsonLdScript } from '@/lib/jsonld';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const tours = await tourService.getTours();
  if (!Array.isArray(tours)) return [];
  const params: { id: string }[] = [];
  tours.forEach((t) => {
    params.push({ id: String(t.id) });
    const slug = (t as any).slug || (t as any)?.seo?.url_slug;
    if (slug) {
      const clean = String(slug)
        .replace(/^\/?(tours|tour-packages)\//i, '')
        .replace(/^\/+|\/+$/g, '');
      if (clean && clean !== String(t.id)) {
        params.push({ id: clean });
      }
    }
  });
  return params;
}

export const revalidate = 86400; // 24 hours ISR

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const tour = await tourService.getTourById(id);

  if (!tour) {
    return {
      title: 'Tour Package Not Found | World Track Aviation',
      robots: { index: false, follow: false },
    };
  }

  return buildMetadata({
    itemSeo: tour?.seo ?? null,
    pageKey: 'tours',
    canonicalPath: tour?.seo?.canonical_url || `https://worldtracktravel.com/tour-packages/${id}/`,
    fallbackTitle: tour
      ? `${tour.title} (${tour.duration}) | World Track Aviation`
      : 'Tour Details | World Track Aviation',
    fallbackDescription: tour
      ? (tour.seo?.meta_description ||
        `Discover ${tour.destination} with ${tour.title}. Includes ${tour.inclusions?.join(', ') || 'luxury hotels, transfers, and guided sightseeing'}.`)
      : 'Exclusive worldwide holiday packages and tours by World Track Aviation.',
  });
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const tour = await tourService.getTourById(id);

  if (!tour) {
    notFound();
  }

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Tour Packages', path: '/tour-packages/' },
    { name: tour?.title || 'Tour Details', path: `/tour-packages/${id}/` },
  ];

  const adminSchema = (tour as any)?.seo?.custom_schema_json || (tour as any)?.custom_schema_json;

  return (
    <>
      {adminSchema && <JsonLdScript schema={adminSchema} />}
      <TourDetailPage initialTour={tour} />
    </>
  );
}
