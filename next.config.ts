import type { NextConfig } from "next";
import { deployEnv, securityHeaders } from "./src/lib/security";

const nextConfig: NextConfig = {
  // Security headers and CSP on every response (see src/lib/security.ts).
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders(deployEnv()) }];
  },
};

export default nextConfig;
