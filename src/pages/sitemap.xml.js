// pages/sitemap.xml.js
// Google reads this to index all your book pages
// Access it at: https://vidyashelf.com/sitemap.xml

import { getFirestore } from 'firebase-admin/firestore';
import { initAdminIfNeeded } from '../lib/firebaseAdmin';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://vidyashelf.com';

function generateSiteMap(books) {
  return `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <!-- Static pages -->
    <url>
      <loc>${SITE_URL}</loc>
      <changefreq>daily</changefreq>
      <priority>1.0</priority>
    </url>
    <url>
      <loc>${SITE_URL}/upload</loc>
      <changefreq>monthly</changefreq>
      <priority>0.5</priority>
    </url>

    <!-- Dynamic book pages -->
    ${books.map(book => `
    <url>
      <loc>${SITE_URL}/books/${book.id}</loc>
      <lastmod>${book.updatedAt || new Date().toISOString()}</lastmod>
      <changefreq>weekly</changefreq>
      <priority>0.8</priority>
    </url>`).join('')}
  </urlset>`;
}

export async function getServerSideProps({ res }) {
  try {
    initAdminIfNeeded();
    const db = getFirestore();
    const snap = await db.collection('books')
      .where('status', '==', 'active')
      .select('id', 'updatedAt')
      .get();

    const books = snap.docs.map(d => ({
      id: d.id,
      updatedAt: d.data().updatedAt?.toDate?.()?.toISOString() || null,
    }));

    const sitemap = generateSiteMap(books);
    res.setHeader('Content-Type', 'text/xml');
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate');
    res.write(sitemap);
    res.end();
  } catch {
    res.status(500).end();
  }

  return { props: {} };
}

export default function Sitemap() { return null; }
