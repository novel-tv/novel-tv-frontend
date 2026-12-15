import { JsonLd } from "@/components/seo/JsonLd";
import { itemListJsonLd, loadGenres, loadSeries } from "@/lib/catalog-server";
import { TvShowsBrowser, type TvShowsInitialData } from "./TvShowsBrowser";

export default async function TvShowsPage() {
  const [genres, shows] = await Promise.all([loadGenres(), loadSeries("per_page=10")]);
  const initialData: TvShowsInitialData | null = genres && shows ? { genres, shows } : null;

  return (
    <>
      {shows && shows.length > 0 && (
        <JsonLd data={itemListJsonLd("TV Shows", shows.map((s) => ({ title: s.title, path: `/series/${s.slug}` })))} />
      )}
      <TvShowsBrowser initialData={initialData} />
    </>
  );
}
