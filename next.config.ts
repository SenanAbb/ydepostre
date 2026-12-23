import type { NextConfig } from "next";

/** Host del bucket público de imágenes (Neon Object Storage), para que next/image pueda optimizarlas. En desarrollo se sirven por /media. */
const storageHost = process.env.AWS_ENDPOINT_URL_S3 ? new URL(process.env.AWS_ENDPOINT_URL_S3) : null;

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
    remotePatterns: storageHost ? [{ protocol: storageHost.protocol.replace(":", "") as "https" | "http", hostname: storageHost.hostname, pathname: "/recetarios-public/**" }] : [],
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
