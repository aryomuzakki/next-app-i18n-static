import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const isProd = process.env.NODE_ENV === "production";
const hideConsole = process.env.HIDE_CONSOLE ? process.env.HIDE_CONSOLE === "true" : isProd;

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactCompiler: true,
  poweredByHeader: false,
  typescript: { ignoreBuildErrors: true },
  compiler: { removeConsole: hideConsole },
  images: { unoptimized: true },
};

export default withNextIntl(nextConfig);
