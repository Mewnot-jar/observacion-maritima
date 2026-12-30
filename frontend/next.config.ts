import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Next 16 solo acepta las calidades que se listan acá (75 es la normal; 100 para el emblema)
    qualities: [75, 100],
  },
};

export default nextConfig;
