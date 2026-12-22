import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = __dirname;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep Turbopack and file tracing rooted at the project directory for
  // consistent Vercel and local builds.
  turbopack: {
    root: projectRoot,
  },
  outputFileTracingRoot: projectRoot,
  images: {
    // The OG-preview proxy is same-origin but carries a `?url=` query, which
    // next/image refuses unless the local path is explicitly allowed.
    // Listing any pattern closes every other local path, so the pictures with
    // string `src`s (products in lib/site-config.ts, sites and films in
    // lib/content.ts) need one too.
    localPatterns: [
      { pathname: "/api/og-image" },
      { pathname: "/products/**", search: "" },
      { pathname: "/sites/**", search: "" },
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "tse3.mm.bing.net",
      },
      {
        protocol: "https",
        hostname: "www.mql5.com",
      },
      {
        protocol: "https",
        hostname: "jeffreysprompts.com",
      },
      {
        protocol: "https",
        hostname: "agent-flywheel.com",
      },
      {
        protocol: "https",
        hostname: "brennerbot.org",
      },
    ],
  },
  // Headers for caching and service worker
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
        ],
      },
      {
        // Long-lived cache for hashed static assets (JS, CSS chunks)
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // Security headers for all routes
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
