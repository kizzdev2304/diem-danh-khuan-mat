/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Fix cross-origin warning in development
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  webpack: (config, { isServer }) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
      crypto: false,
      encoding: false,
    };
    
    // Ignore node-fetch in client-side bundle
    if (!isServer) {
      config.resolve.alias = {
        ...config.resolve.alias,
        'node-fetch': false,
      };
    }
    
    return config;
  },
}

module.exports = nextConfig

