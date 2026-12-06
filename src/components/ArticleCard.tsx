import Image from "next/image";
import Link from "next/link";
import type { Article } from "@/content/types";
import { formatArticleDate } from "@/lib/time";

export function ArticleCard({ article, showImage = true }: { article: Article; showImage?: boolean }) {
  return (
    <Link href={`/news/${article.slug}`} className="art">
      {showImage && article.image && (
        <div className="art-thumb">
          <Image src={article.image.src} alt={article.image.alt} width={article.image.width} height={article.image.height} sizes="(max-width: 760px) 100vw, 400px" />
        </div>
      )}
      <div>
        <time dateTime={article.date}>{formatArticleDate(article.date)}</time>
        <h3>{article.title}</h3>
        <p className="muted">{article.summary}</p>
      </div>
    </Link>
  );
}
