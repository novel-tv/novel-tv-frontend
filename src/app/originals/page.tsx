import { JsonLd } from "@/components/seo/JsonLd";
import { itemListJsonLd, loadMovies, loadSeries } from "@/lib/catalog-server";
import { OriginalsBrowser, type OriginalsInitialData } from "./OriginalsBrowser";

export default async function OriginalsPage() {
  const [movies, series] = await Promise.all([
    loadMovies("original=1&per_page=20"),
    loadSeries("original=1&per_page=20"),
  ]);
  const initialData: OriginalsInitialData | null = movies && series ? { movies, series } : null;
  const items = [
    ...(movies ?? []).map((m) => ({ title: m.title, path: `/movies/${m.slug}` })),
    ...(series ?? []).map((s) => ({ title: s.title, path: `/series/${s.slug}` })),
  ];

  return (
    <>
      {items.length > 0 && <JsonLd data={itemListJsonLd("Originals", items)} />}
      <OriginalsBrowser initialData={initialData} />
    </>
  );
}
