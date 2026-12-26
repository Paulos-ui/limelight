import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The launch record is read from disk at request time, so it has to ship with the server code.
  outputFileTracingIncludes: { "/**": ["./data/launch.json"] },
};

export default config;
