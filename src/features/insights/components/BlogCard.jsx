import React from 'react';
import Link from 'next/link';

const DEFAULT_BLOG_IMAGE = 'https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?auto=format&fit=crop&w=800&q=80';

function stripHtmlTags(str) {
  if (!str || typeof str !== 'string') return '';
  return str
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function formatBlogDate(dateStr) {
  if (!dateStr) return 'Feb 18, 2026';
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
  } catch {}
  return dateStr;
}

export function BlogCard({ article, href, onClick, className = '' }) {
  const imageUrl = article?.image || DEFAULT_BLOG_IMAGE;
  const slug = article?.slug || article?.seo?.url_slug || article?.id;
  const targetHref = href || (slug ? `/our-blogs/${slug}/` : null);
  const rawTitle = article?.title || article?.name || 'Travel Guide';
  const displayTitle = stripHtmlTags(rawTitle);

  const rawBadge = article?.badge || article?.category || 'UMRAH GUIDE';
  const displayBadge = stripHtmlTags(rawBadge).toUpperCase();

  const rawSummary = article?.summary || article?.description || article?.short_description || 'Essential travel insights and guides.';
  const displaySummary = stripHtmlTags(rawSummary);

  const rawAuthor = article?.author || 'Hafiz Umair Siddique';
  const displayAuthor = stripHtmlTags(rawAuthor);

  const rawDate = article?.date || article?.created_at;
  const displayDate = formatBlogDate(rawDate);

  const cardContent = (
    <>
      {/* Media Image & Category Pill */}
      <div className="wt-blog-card-media">
        <img
          src={imageUrl}
          alt={article?.image_alt_text || article?.alt_text || article?.seo?.image_alt || `${displayTitle} - World Track Aviation`}
          className="wt-blog-card-img"
          loading="lazy"
          decoding="async"
          width={360}
          height={205}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = DEFAULT_BLOG_IMAGE;
          }}
        />
        <div className="wt-blog-card-badge">
          <span>{displayBadge}</span>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="wt-blog-card-body">
        {/* Date and Author */}
        <div className="wt-blog-card-meta">
          {displayDate} · By {displayAuthor}
        </div>

        {/* Title */}
        <h3 className="wt-blog-card-title">{displayTitle}</h3>

        {/* Summary Description */}
        <p className="wt-blog-card-summary">{displaySummary}</p>

        {/* Bottom Action Line */}
        <div className="wt-blog-card-footer">
          <span className="wt-blog-card-read-text">Read Full Guide</span>
          <span className="wt-blog-card-arrow">&rarr;</span>
        </div>
      </div>
    </>
  );

  if (targetHref && !onClick) {
    return (
      <Link
        href={targetHref}
        className={`wt-blog-card ${className}`}
        id={`blog-card-${article?.id}`}
      >
        {cardContent}
      </Link>
    );
  }

  return (
    <div
      className={`wt-blog-card ${className}`}
      onClick={onClick}
      id={`blog-card-${article?.id}`}
      style={{ cursor: 'pointer' }}
    >
      {cardContent}
    </div>
  );
}

export default BlogCard;
