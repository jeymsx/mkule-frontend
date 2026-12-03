import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// The WordPress backend serves the post images. Allow whichever host
// NEXT_PUBLIC_WP_URL points at, plus Pantheon for older uploads.
const wpUrl = process.env.NEXT_PUBLIC_WP_URL ? new URL(process.env.NEXT_PUBLIC_WP_URL) : null;
const wpOrigin = wpUrl ? wpUrl.origin : "";

const cspHeader = `
default-src 'self';
script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.googletagmanager.com https://platform.twitter.com;
style-src 'self' 'unsafe-inline';
img-src 'self' blob: data: ${wpOrigin} https://*.pantheonsite.io https://*.google-analytics.com https://*.googletagmanager.com https://pbs.twimg.com https://abs.twimg.com;
frame-src https://platform.twitter.com https://syndication.twitter.com https://drive.google.com;
connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://api.twitter.com https://syndication.twitter.com https://cdn.syndication.twimg.com;
font-src 'self';
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'none';
${isDev ? "" : "upgrade-insecure-requests;"}
`;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.pantheonsite.io" },
      ...(wpUrl
        ? [{ protocol: wpUrl.protocol.replace(":", "") as "http" | "https", hostname: wpUrl.hostname, port: wpUrl.port }]
        : []),
    ],
    // Lets a local mock backend (http://localhost) serve images in development.
    dangerouslyAllowLocalIP: isDev,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: cspHeader.replace(/\n/g, " ").trim() },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
    ];
  },
};

export default nextConfig;
