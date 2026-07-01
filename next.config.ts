/** @type {import('next').NextConfig} */

const nextConfig = {
  // ─── Compressão ─────────────────────────────────────────────
  compress: true,

  // ─── Segurança ──────────────────────────────────────────────
  poweredByHeader: false,
  reactStrictMode: true,

  // ─── Geração de ETags para caching ──────────────────────────
  generateEtags: true,

  // ─── Imagens ────────────────────────────────────────────────
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "loremflickr.com",
      },
      {
        protocol: "https",
        hostname: "degusta.onrender.com",
        port: "",
        pathname: "/**",
      },
    ],
  },

  // ─── Server Components ──────────────────────────────────────
  serverExternalPackages: [],

  // ─── Headers HTTP para caching agressivo ────────────────────
  async headers() {
    return [
      {
        source: "/:all*(svg|jpg|png|webp|avif|woff2|css)",
        locale: false,
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
