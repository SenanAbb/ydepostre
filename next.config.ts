import type { NextConfig } from "next";

/** Host del bucket público de imágenes (R2), para que next/image pueda optimizarlas. En desarrollo se sirven por /media. */
const r2Host = process.env.R2_PUBLIC_URL ? new URL(process.env.R2_PUBLIC_URL) : null;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Módulos nativos / WASM del procesado de PDF: no se empaquetan, se cargan tal cual en el servidor.
  serverExternalPackages: ["mupdf", "sharp"],
  async redirects() {
    return [{ source: "/mi-perfil", destination: "/mi-cuenta", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: r2Host ? [{ protocol: r2Host.protocol.replace(":", "") as "https" | "http", hostname: r2Host.hostname }] : [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
