/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  reactStrictMode: false,

  webpack: (config) => {
    // Removed the lucide-react alias as it's not necessary in most cases
    // and was causing issues with ES modules
    return config
  },
}

export default nextConfig
