import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["unpdf", "mammoth"],
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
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
