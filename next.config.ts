import type { NextConfig } from "next";

// Pages and games use inline scripts, so 'unsafe-inline' stays allowed for scripts.
// Everything else is limited to this site, Supabase and https images (project covers).
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://rnzahxgzewikdzzitkiu.supabase.co";
const dev = process.env.NODE_ENV === "development";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval' https://va.vercel-scripts.com" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' data: blob:",
  // The games also run from this site and always talk to the production project.
  `connect-src 'self' data: blob: ${supabase} https://rnzahxgzewikdzzitkiu.supabase.co${dev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // Used for link previews of project covers. Never allow every host: that turns the optimizer into an open proxy.
    remotePatterns: [
      { protocol: "https", hostname: "rnzahxgzewikdzzitkiu.supabase.co", pathname: "/storage/v1/object/public/project-images/**" },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "geolocation=(), microphone=(), camera=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
