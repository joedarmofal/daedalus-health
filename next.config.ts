import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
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
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  serverExternalPackages: ["unpdf", "mammoth"],
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/accreditation",
        destination: "/emergency-services",
        permanent: true,
      },
      {
        source: "/accreditation/:path*",
        destination: "/emergency-services/:path*",
        permanent: true,
      },
      {
        source: "/security",
        destination: "/trust",
        permanent: true,
      },
      {
        source: "/security/:path*",
        destination: "/trust/:path*",
        permanent: true,
      },
      {
        source: "/blog/:slug",
        destination: "/flight-envelope/:slug",
        permanent: true,
      },
      {
        source: "/middle-course",
        destination: "/flight-envelope",
        permanent: true,
      },
      {
        source: "/middle-course/:slug",
        destination: "/flight-envelope/:slug",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
