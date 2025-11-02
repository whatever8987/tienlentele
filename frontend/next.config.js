/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    externalDir: true
  },
  output: process.env.NODE_ENV === "production" ? "standalone" : undefined,
  images: {
    remotePatterns: [
      {
        hostname: "unogame.site",
        pathname: "/images/**",
        protocol: "https"
      }
    ]
  },
  reactStrictMode: false,
  webpack: (config, { isServer }) => {
    // Exclude colyseus.js from server-side bundle (it's client-only)
    if (isServer) {
      config.externals = config.externals || []
      config.externals.push('colyseus.js')
    }
    return config
  }
}

const withNextIntl = require("next-intl/plugin")()

module.exports = withNextIntl(nextConfig)
