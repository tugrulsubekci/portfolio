import type { NextConfig } from "next";
import { PRIVATE_HEADERS, PRIVATE_PATHS, deployEnv, securityHeaders } from "./src/lib/security";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/agent": [
      // The agent reads the posts at runtime (search_site, read_post); file tracing can't follow the cwd-based path.
      "./src/content/blog/**/*.mdx",
      // The embedding model (scripts/fetch-model.mjs) and the ONNX runtime, which loads its binary by platform at
      // runtime, so tracing misses it. Only Vercel's linux-x64 binary ships (about 45 MB, not 300).
      "./.cache/models/**",
      // pnpm links packages with symlinked folders. Vercel rejects a function that lists a symlink and also files
      // under it ("invalid deployment package"), and Turbopack's trace already lists the hoisted onnxruntime-common
      // and sharp links. So these globs name real folders, except onnxruntime-node: transformers.js resolves it
      // through its own link, which the trace leaves out, so its files are copied to that path.
      "./node_modules/.pnpm/@huggingface+transformers@*/node_modules/onnxruntime-node/{package.json,dist/**}",
      "./node_modules/.pnpm/@huggingface+transformers@*/node_modules/onnxruntime-node/bin/napi-v6/linux/x64/**",
      // The binding requires onnxruntime-common's CommonJS build, found through the traced link in pnpm's hoisted
      // folder (node_modules/.pnpm/node_modules).
      "./node_modules/.pnpm/onnxruntime-common@*/node_modules/onnxruntime-common/{package.json,dist/**}",
      // transformers.js imports sharp when it loads; sharp opens libvips by path, which tracing also misses. These
      // linux-x64 packages exist only in Vercel's (Linux) install.
      "./node_modules/.pnpm/@img+sharp-linux-x64@*/node_modules/@img/sharp-linux-x64/**",
      "./node_modules/.pnpm/@img+sharp-libvips-linux-x64@*/node_modules/@img/sharp-libvips-linux-x64/**",
    ],
  },
  outputFileTracingExcludes: {
    "/api/agent": ["**/onnxruntime-node/bin/napi-v6/{darwin,win32}/**", "**/onnxruntime-node/bin/napi-v6/linux/arm64/**"],
  },
  // Security headers and CSP on every response, and no indexing or caching of the admin (see src/lib/security.ts).
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders(deployEnv()) },
      ...PRIVATE_PATHS.map((source) => ({ source, headers: PRIVATE_HEADERS })),
    ];
  },
};

export default nextConfig;
