import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: `npm run build` writes plain HTML/CSS/JS to ./out
  // (Render Static Site -> Publish Directory: out).
  output: "export",
  // The built-in image optimiser needs a server; serve images as-is.
  images: { unoptimized: true },
};

export default nextConfig;
