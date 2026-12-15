import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import type { Movie } from "@/lib/movies";
import { movieJsonLd, titleMetadata } from "@/lib/seo";
import { fetchPublic } from "@/lib/server-fetch";
import { MovieDetail } from "./MovieDetail";

type Props = { params: Promise<{ slug: string }> };

function loadMovie(slug: string) {
  return fetchPublic<{ data: Movie }>(`movies/${encodeURIComponent(slug)}`);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await loadMovie(slug);
  if (result.status !== "ok") return {};

  const movie = result.data.data;
  return titleMetadata(movie, { path: `/movies/${movie.slug}`, year: movie.release_year, ogType: "video.movie" });
}

export default async function MovieDetailPage({ params }: Props) {
  const { slug } = await params;
  const result = await loadMovie(slug);

  // A real 404 status tells search engines the page doesn't exist. Other
  // failures (backend briefly down) fall back to the client fetch.
  if (result.status === "not_found") notFound();

  const movie = result.status === "ok" ? result.data.data : null;

  return (
    <>
      {movie && <JsonLd data={movieJsonLd(movie)} />}
      <MovieDetail slug={slug} initialMovie={movie} />
    </>
  );
}
