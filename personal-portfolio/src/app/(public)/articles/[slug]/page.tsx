
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { connectToDatabase } from "@/lib/db";
import { Article } from "@/models/Articles";

import "../../../../styles/article-individual.css";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export default async function ArticlePage({
  params,
}: ArticlePageProps) {
  const { slug } = await params;

  await connectToDatabase();

  const article = await Article.findOne({ slug }).lean();

  if (!article) notFound();

  const previousArticle = await Article.findOne({
    createdAt: { $lt: article.createdAt },
  })
    .sort({ createdAt: -1 })
    .select("title slug")
    .lean();

  const nextArticle = await Article.findOne({
    createdAt: { $gt: article.createdAt },
  })
    .sort({ createdAt: 1 })
    .select("title slug")
    .lean();

  const tags: string[] = Array.isArray(article.tags)
    ? article.tags
    : [];

  const paragraphs = String(article.content ?? "")
    .split(/\n\s*\n/)
    .filter((paragraph) => paragraph.trim());

  const formattedDate = article.createdAt
    ? new Date(article.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <>
    <Navbar />
    <main className="article-detail">
      {/* Breadcrumb */}
      <div className="article-breadcrumb">
        <Link href="/" aria-label="Home">⌂</Link>
        <span>›</span>
        <Link href="/articles">Articles</Link>
        <span>›</span>
        <span>{article.title}</span>
      </div>

      {/* Article header */}
      <section className="article-hero">
        <div className="article-hero-text">
          {tags[0] && (
            <p className="article-category">{tags[0]}</p>
          )}

          <h1>{article.title}</h1>

          <p className="article-excerpt">{article.excerpt}</p>

          <div className="article-author">
            <div className="article-author-avatar">
              S
            </div>

            <div>
              <p className="article-author-name">Sneha Rao</p>
              <p className="article-meta">
                {formattedDate}
                <span>•</span>
                5 min read
              </p>
            </div>
          </div>
        </div>

        <div className="article-hero-media">
          {article.coverImage && (
            <Image
              src={article.coverImage}
              alt={article.title}
              width={900}
              height={600}
              priority
              className="article-cover"
            />
          )}

          <div className="article-actions">
            <button type="button" aria-label="Like article">
              ♡ <span>Like</span>
            </button>

            <button type="button" aria-label="Comments">
              ▢ <span>Comment</span>
            </button>

            <button type="button" aria-label="Save article">
              ♧ <span>Save</span>
            </button>

            <button
              type="button"
              aria-label="Share article"
            >
              ↗ <span>Share</span>
            </button>
          </div>
        </div>
      </section>

      <div className="article-divider" />

      {/* Article body */}
      <article className="article-body">
        {paragraphs.length > 0 ? (
          paragraphs.map((paragraph, index) => (
            <section
              className="article-section"
              key={`${index}-${paragraph.slice(0, 20)}`}
            >
              <h2>
                {index + 1}.{" "}
                {index === 0
                  ? "Introduction"
                  : ` ${paragraph.split(/[.!?]/)[0].slice(0, 48)}`}
              </h2>

              <p>{paragraph}</p>

              {index === 0 && (
                <aside className="article-callout">
                  <span className="callout-icon">♧</span>
                  <p>
                    Good ideas begin with curiosity, grow through
                    learning, and become meaningful when shared.
                  </p>
                </aside>
              )}
            </section>
          ))
        ) : (
          <p className="article-empty">
            This article does not have any content yet.
          </p>
        )}
      </article>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="article-tags">
          {tags.map((tag) => (
            <span className="article-tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Previous and next articles */}
      <nav className="article-pagination" aria-label="Other articles">
        {previousArticle ? (
          <Link
            href={`/articles/${previousArticle.slug}`}
            className="article-page-link"
          >
            <span className="article-page-arrow">←</span>
            <span className="article-page-text">
              <small>Previous article</small>
              <strong>{previousArticle.title}</strong>
            </span>
          </Link>
        ) : (
          <div />
        )}

        {nextArticle ? (
          <Link
            href={`/articles/${nextArticle.slug}`}
            className="article-page-link next"
          >
            <span className="article-page-text">
              <small>Next article</small>
              <strong>{nextArticle.title}</strong>
            </span>
            <span className="article-page-arrow">→</span>
          </Link>
        ) : (
          <div />
        )}
      </nav>
    </main>
    <Footer />
    </>
  );
}
