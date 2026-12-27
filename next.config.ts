import type { NextConfig } from "next";

// ============================================================
// SUPABASE CONFIGURATION
// ============================================================

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL;

// ============================================================
// NEXT.JS CONFIGURATION
// ============================================================

const nextConfig: NextConfig = {
  // ----------------------------------------------------------
  // 01. CACHE COMPONENTS
  // ----------------------------------------------------------

  cacheComponents: true,

  partialPrefetching: true,

  // ----------------------------------------------------------
  // 02. SERVER ACTIONS
  // ----------------------------------------------------------

  experimental: {
    serverActions: {
      // Supports files up to 5 MiB, with additional
      // space for multipart form data overhead.

      bodySizeLimit: "6mb",
    },
  },

  // ----------------------------------------------------------
  // 03. REMOTE IMAGE OPTIMIZATION
  // ----------------------------------------------------------

  images: {
    remotePatterns: supabaseUrl
      ? [
          new URL(
            "/storage/v1/object/public/portfolio-public/**",
            supabaseUrl
          ),
        ]
      : [],

    formats: [
      "image/avif",
      "image/webp",
    ],
  },

  // ----------------------------------------------------------
  // 04. TURBOPACK CONFIGURATION
  // ----------------------------------------------------------

  turbopack: {
    rules: {
      "*.css": {
        loaders: [
          "@tailwindcss/turbopack",
        ],

        as: "*.css",
      },
    },
  },
};

export default nextConfig;