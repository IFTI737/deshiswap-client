import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    // Photos come from imgbb (uploads), Unsplash (demo data) and Google (profile pictures).
    remotePatterns: [
      { protocol: 'https', hostname: 'i.ibb.co' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
    ],
  },
};

export default nextConfig;
