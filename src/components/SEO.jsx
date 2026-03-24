// components/SEO.jsx
import { NextSeo } from 'next-seo';

const SITE_NAME = 'VidyaShelf';
const SITE_URL  = process.env.NEXT_PUBLIC_SITE_URL || 'https://vidyashelf.com';
const DEFAULT_DESCRIPTION = 'Free NCERT digital library for Indian students. Browse, read and download Class 1–12 textbooks in Mathematics, Science, History, English, Hindi and more.';

export default function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  image,
  noindex = false,
  type = 'website',
}) {
  const fullTitle = title ? `${title} — ${SITE_NAME}` : `${SITE_NAME} — Free NCERT Library`;

  return (
    <NextSeo
      title={fullTitle}
      description={description}
      noindex={noindex}
      openGraph={{
        type,
        url: SITE_URL,
        title: fullTitle,
        description,
        siteName: SITE_NAME,
        images: image
          ? [{ url: image, width: 1200, height: 630, alt: fullTitle }]
          : [{ url: `${SITE_URL}/og-default.png`, width: 1200, height: 630 }],
      }}
      twitter={{
        handle: '@vidyashelf',
        site: '@vidyashelf',
        cardType: 'summary_large_image',
      }}
      additionalMetaTags={[
        { name: 'keywords', content: 'NCERT, free books, Indian students, CBSE, Class 10, Class 12, textbooks, PDF' },
        { name: 'author', content: 'VidyaShelf' },
        { httpEquiv: 'content-language', content: 'en-IN' },
      ]}
      additionalLinkTags={[
        { rel: 'icon', href: '/favicon.ico' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ]}
    />
  );
}

// ── BOOK-SPECIFIC SEO ─────────────────────────────────────
export function BookSEO({ book }) {
  return (
    <SEO
      title={`${book.title} Class ${book.class} — NCERT ${book.subject}`}
      description={`Read and download NCERT ${book.subject} Class ${book.class} "${book.title}" PDF free. ${book.description || ''}`}
      type="article"
    />
  );
}
