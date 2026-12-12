import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  /* - Fixa a raiz de tracing no projeto (evita avisos de lockfile externo) - */

  outputFileTracingRoot: process.cwd(),
};

export default nextConfig;
