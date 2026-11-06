/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  turbopack: {},
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
        ignored: [
          "**/node_modules/**",
          "**/.next/**",
          "**/.venv/**",
          "**/backend/**",
          "**/.git/**",
        ],
      };
    }
    return config;
  },
  async rewrites() {
    const rawBackendUrl =
      process.env.FASTAPI_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://127.0.0.1:8080";
    const backendUrl = rawBackendUrl.replace(/\/api\/?$/, "");
    return [
      {
        source: "/backend-api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
