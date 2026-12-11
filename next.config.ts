import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";

// Compiles the MDX files and the `defineDocs()` collection in `src/lib/source.ts`.
const withMDX = createMDX();

const nextConfig: NextConfig = {
  output: "export",
  reactStrictMode: true,
  // A static export has no image optimizer, so `next/image` serves files as they are.
  images: { unoptimized: true },
};

export default withMDX(nextConfig);
