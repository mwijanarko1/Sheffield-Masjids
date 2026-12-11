import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  outputFileTracingRoot: projectRoot,
  turbopack: { root: projectRoot },
  // Dev browsers hitting 127.0.0.1 instead of localhost need this for HMR/hydration.
  allowedDevOrigins: ["127.0.0.1", "localhost", "web.localhost"],
  async redirects() {
    return [
      { source: "/masjidly", destination: "/", permanent: true },
      // The monthly timetable lives on the mosque page.
      { source: "/mosques/:slug/timetable", destination: "/mosques/:slug#timetable", permanent: true },
    ];
  },
  async rewrites() {
    return [
      { source: "/mcp", destination: "/api/mcp" },
      { source: "/opengraph-image", destination: "/opengraph-image.png" },
    ];
  },
  async headers() {
    const webMcpOriginTrial = process.env.WEBMCP_ORIGIN_TRIAL_TOKEN?.trim();
    if (!webMcpOriginTrial) return [];

    return [
      {
        source: "/:path*",
        headers: [{ key: "Origin-Trial", value: webMcpOriginTrial }],
      },
    ];
  },
};

export default nextConfig;

