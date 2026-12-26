import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The launch records are read from disk at request time, so they have to ship with the server code.
  outputFileTracingIncludes: { "/**": ["./data/*.json"] },
};

export default config;
