/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The frame-sequence + CSS-background imagery are drawn to <canvas> / set via
  // CSS, so they cannot go through next/image. next/image is used for real
  // content <img> tags. Local assets in /public are served + optimised as-is.
  images: {
    formats: ["image/webp"],
  },
};

export default nextConfig;
