/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // 🔴 IMPORTANT: fixes Leaflet "map container already initialized"

  images: {
    domains: ["firebasestorage.googleapis.com"],
  },
};

module.exports = nextConfig;
