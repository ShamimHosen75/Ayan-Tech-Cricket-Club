import Image from "next/image";
import Link from "next/link";
import { Crest } from "@/components/Crest";
import { getContent, isSampleContent } from "@/content";
import type { Article, GalleryItem } from "@/content/types";
import { formatArticleDate } from "@/lib/time";

function Tile({ item, index, article }: { item: GalleryItem; index: number; article?: Article }) {
  const body = (
    <>
      <div className={`g-media tone-${index % 4}`}>
        {item.photo ? (
          <Image src={item.photo.src} alt={item.photo.alt} width={item.photo.width} height={item.photo.height} sizes="(max-width: 760px) 80vw, 400px" />
        ) : (
          <Crest size={120} decorative className="g-mark" />
        )}
        {(article || item.kind === "story") && <span className="g-kind">Story</span>}
      </div>
      <div className="g-text">
        {item.date && <time dateTime={item.date}>{formatArticleDate(item.date)}</time>}
        <h3>{item.title}</h3>
        {item.caption && <p>{item.caption}</p>}
      </div>
    </>
  );
  return (
    <li className={`g-tile${index === 0 ? " g-wide" : ""}`}>
      {article ? <Link href={`/news/${article.slug}`} className="g-in">{body}</Link> : <div className="g-in">{body}</div>}
    </li>
  );
}

/** Gallery and stories. Tiles without a photo show a branded placeholder, never a stock image. */
export async function HomeGallery() {
  const content = await getContent();
  const items = content.gallery ?? [];
  if (!items.length) return null;
  return (
    <section className="sec gallery-sec" aria-labelledby="gallery-heading">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <span className="eyebrow eyebrow-red">Gallery</span>
            <h2 id="gallery-heading">Photos and stories</h2>
          </div>
          <span style={{ display: "flex", gap: 16, alignItems: "center" }}>
            {isSampleContent && <span className="sample-tag muted">Sample</span>}
            <Link href="/news" className="link">All stories</Link>
          </span>
        </div>
        <ul className="gallery" role="list">
          {items.map((item, i) => <Tile key={item.id} item={item} index={i} article={item.articleSlug ? content.articles.find((a) => a.slug === item.articleSlug) : undefined} />)}
        </ul>
      </div>
    </section>
  );
}
