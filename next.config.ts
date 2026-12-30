import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // A second build folder lets a design preview run beside the launch desk without replacing its build.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // The launch records are read from disk at request time, so they have to ship with the server code.
  outputFileTracingIncludes: { "/**": ["./data/*.json"] },
};

export default config;
