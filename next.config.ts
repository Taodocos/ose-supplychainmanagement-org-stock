const nextConfig = {
  output: "standalone",
  serverExternalPackages: ["mongoose"],
  experimental: {
    turbopack: false,
  },
};

module.exports = nextConfig;