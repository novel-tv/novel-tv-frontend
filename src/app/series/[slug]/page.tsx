import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import type { Series } from "@/lib/series";
import { seriesJsonLd, titleMetadata } from "@/lib/seo";
import { fetchPublic } from "@/lib/server-fetch";
import { SeriesDetail } from "./SeriesDetail";

type Props = { params: Promise<{ slug: string }> };

function loadSeries(slug: string) {
  return fetchPublic<{ data: Series }>(`series/${encodeURIComponent(slug)}`);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await loadSeries(slug);
  if (result.status !== "ok") return {};

  const series = result.data.data;
  return titleMetadata(series, {
    path: `/series/${series.slug}`,
    year: series.first_air_year,
    ogType: "video.tv_show",
  });
}

export default async function SeriesDetailPage({ params }: Props) {
  const { slug } = await params;
  const result = await loadSeries(slug);

  if (result.status === "not_found") notFound();

  const series = result.status === "ok" ? result.data.data : null;

  return (
    <>
      {series && <JsonLd data={seriesJsonLd(series)} />}
      <SeriesDetail slug={slug} initialSeries={series} />
    </>
  );
}
