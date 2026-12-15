import { JsonLd } from "@/components/seo/JsonLd";
import { itemListJsonLd, loadGenres, loadMovies } from "@/lib/catalog-server";
import { MoviesBrowser, type MoviesInitialData } from "./MoviesBrowser";

export default async function MoviesPage() {
  const [genres, featured, latest] = await Promise.all([
    loadGenres(),
    loadMovies("featured=1&per_page=10"),
    loadMovies("per_page=15"),
  ]);
  const initialData: MoviesInitialData | null =
    genres && featured && latest ? { genres, featured, latest } : null;

  return (
    <>
      {latest && latest.length > 0 && (
        <JsonLd data={itemListJsonLd("Movies", latest.map((m) => ({ title: m.title, path: `/movies/${m.slug}` })))} />
      )}
      <MoviesBrowser initialData={initialData} />
    </>
  );
}
