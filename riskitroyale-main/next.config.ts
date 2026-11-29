import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

// Pin Turbopack to this directory so a lockfile in a parent folder cannot become the workspace root.
const root = path.dirname(fileURLToPath(import.meta.url));

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // next dev already trusts localhost and its subdomains. 127.0.0.1 is a distinct hostname,
  // so it needs an explicit entry or HMR and dev assets are rejected when browsing by IP.
  allowedDevOrigins: ["*.local", "*.localhost", "127.0.0.1"],
  turbopack: { root },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "same-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }];
  },
};
export default config;
