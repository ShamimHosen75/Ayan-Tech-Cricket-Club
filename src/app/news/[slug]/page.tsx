import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackIcon } from "@/components/Icons";
import { getArticle, getContent } from "@/content";
import { canonical, staticSlugs } from "@/lib/site";
import { formatArticleDate } from "@/lib/time";

export async function generateStaticParams() {
  return staticSlugs((await getContent()).articles);
}

export async function generateMetadata({ params }: PageProps<"/news/[slug]">): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.summary,
    openGraph: { type: "article", title: a.title, description: a.summary, publishedTime: a.date, images: a.image ? [{ url: a.image.src, alt: a.image.alt }] : undefined },
    ...canonical(`/news/${a.slug}`),
  };
}

export default async function ArticlePage({ params }: PageProps<"/news/[slug]">) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  const match = (await getContent()).matches.find((m) => m.reportSlug === article.slug);
  return (
    <article>
      <header className="wrap-narrow" style={{ paddingTop: 56, paddingBottom: 32 }}>
        <Link href="/news" className="link back-link"><BackIcon /> All news</Link>
        <p className="eyebrow" style={{ color: "var(--red-deep)", marginBottom: 12 }}>
          <time dateTime={article.date}>{formatArticleDate(article.date, true)}</time>
          {article.category ? ` · ${article.category}` : ""}
        </p>
        <h1 style={{ fontSize: "clamp(40px, 6vw, 72px)", lineHeight: 0.95, marginBottom: 18 }}>{article.title}</h1>
        <p className="muted" style={{ fontSize: 22, lineHeight: 1.5 }}>{article.summary}</p>
      </header>
      {article.image && (
        <figure className="wrap" style={{ maxWidth: 1060, margin: "0 auto 40px" }}>
          <Image src={article.image.src} alt={article.image.alt} width={article.image.width} height={article.image.height} sizes="(max-width: 1060px) 100vw, 1060px" style={{ width: "100%", height: "auto", borderRadius: 12 }} priority />
          {article.image.caption && <figcaption className="muted" style={{ fontSize: 14, marginTop: 10 }}>{article.image.caption}</figcaption>}
        </figure>
      )}
      <div className="wrap-narrow prose" style={{ paddingBottom: 32 }}>
        {article.body.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <footer className="wrap-narrow" style={{ paddingBottom: 72 }}>
        <div style={{ borderTop: "1px solid var(--line)", paddingTop: 28, display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
          <Link href="/news" className="btn btn-navy btn-sm"><BackIcon /> Back to news</Link>
          {match && <Link href={`/matches/${match.slug}`} className="link">Full scorecard</Link>}
        </div>
      </footer>
    </article>
  );
}
