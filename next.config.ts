import type { NextConfig } from "next";
import { destinationsHref, fleetHref, proposalHref } from "./src/lib/public-links";
import { localePath } from "./src/lib/locale-paths";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    return [{ source: "/_AMapService/:path*", destination: "/api/amap/:path*" }];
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
      {
        source: "/:locale(zh)?/newsletter/action",
        headers: [{ key: "Referrer-Policy", value: "no-referrer" }],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Frame-Options", value: "DENY" }],
      },
    ];
  },
  async redirects() {
    const retired = [
      ["/destinations", destinationsHref],
      ["/products/ground-operations", fleetHref],
      ["/contact", proposalHref],
    ] as const;
    return [
      ...retired.flatMap(([path, destination]) =>
        (["en", "zh"] as const).map(locale => ({
          source: localePath(path, locale),
          destination: destination(locale),
          permanent: true,
        }))
      ),
      {
        source: "/destinations/zhengzhou",
        destination: "/destinations/henan",
        permanent: true,
      },
      {
        source: "/zh/destinations/zhengzhou",
        destination: "/zh/destinations/henan",
        permanent: true,
      },
    ];
  },
  images: {
    qualities: [75, 85],
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;

