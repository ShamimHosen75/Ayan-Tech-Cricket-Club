import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { EmptyState } from "@/components/EmptyState";
import { PageHero } from "@/components/PageHero";
import { getArticlesNewestFirst } from "@/content";
import { canonical } from "@/lib/site";
import { formatArticleDate } from "@/lib/time";

export const metadata: Metadata = {
  title: "News",
  description: "Club news, match reports and announcements from Ayan Tech Cricket Club.",
  ...canonical("/news"),
};

export default async function NewsPage() {
  const [lead, ...rest] = await getArticlesNewestFirst();
  return (
    <>
      <PageHero eyebrow="Club news" title="News" />
      <div className="wrap sec" style={{ paddingTop: 48 }}>
        {!lead ? (
          <EmptyState title="No news yet"><p>Club announcements and match reports will appear here.</p></EmptyState>
        ) : (
          <>
            <article className={`news-lead${lead.image ? "" : " no-image"}`}>
              {lead.image && (
                <div className="art-thumb">
                  <Image src={lead.image.src} alt={lead.image.alt} width={lead.image.width} height={lead.image.height} sizes="(max-width: 899px) 100vw, 700px" priority />
                </div>
              )}
              <div>
                <time className="eyebrow muted" dateTime={lead.date}>{formatArticleDate(lead.date)}</time>
                <h2 style={{ fontSize: "clamp(36px, 4.4vw, 52px)", margin: "10px 0 14px" }}>
                  <Link href={`/news/${lead.slug}`} style={{ textDecoration: "none" }}>{lead.title}</Link>
                </h2>
                <p className="muted" style={{ fontSize: 19, marginBottom: 18 }}>{lead.summary}</p>
                <Link href={`/news/${lead.slug}`} className="link" aria-label={`Read article: ${lead.title}`}>Read article</Link>
              </div>
            </article>
            {rest.length > 0 && (
              <div className="grid grid-3">
                {rest.map((a) => <ArticleCard key={a.slug} article={a} />)}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
