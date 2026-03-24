/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',

  // ── SEO: Allow Google to index all pages ─────────────
  reactStrictMode: true,

  // ── IMAGE OPTIMISATION ─────────────────────────────────
  images: {
    domains: [
      'storage.googleapis.com',
      'lh3.googleusercontent.com', // Google profile pics
      'firebasestorage.googleapis.com',
    ],
    formats: ['image/avif', 'image/webp'],
  },

  // ── SECURITY HEADERS ───────────────────────────────────
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-DNS-Prefetch-Control',  value: 'on' },
          { key: 'X-Frame-Options',          value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options',   value: 'nosniff' },
          { key: 'Referrer-Policy',          value: 'strict-origin-when-cross-origin' },
        ],
      },
      {
        // Cache static assets for 1 year
        source: '/_next/static/(.*)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },

  // ── REDIRECTS ──────────────────────────────────────────
  async redirects() {
    return [
      { source: '/home', destination: '/', permanent: true },
    ];
  },

  // ── WEBPACK: Bundle analyser in dev ────────────────────
  webpack(config, { isServer }) {
    if (!isServer) {
      // Reduce bundle size — don't include Node modules in browser bundle
      config.resolve.fallback = { fs: false, net: false, tls: false };
    }
    return config;
  },
};

module.exports = nextConfig;
