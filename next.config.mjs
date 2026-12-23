const backend = process.env.FASTAPI_ORIGIN
  ?.trim()
  .replace(/\/+$/, "");

export default {
  devIndicators: false,

  experimental: {
    cpus: 2,
  },
  async headers() {
  return [
    {
      source: "/:path*",
      headers: [
        {
          key: "Cross-Origin-Opener-Policy",
          value: "same-origin-allow-popups",
        },
      ],
    },
  ];
},
  async rewrites() {
    if (!backend) {
      if (process.env.NEXT_PUBLIC_API_BASE === "/api/v1") {
        throw new Error("FASTAPI_ORIGIN is missing.");
      }
      return [];
    }

    const url = new URL(backend);

    if (
      url.origin !== backend ||
      !["http:", "https:"].includes(url.protocol) ||
      (process.env.VERCEL && url.protocol !== "https:")
    ) {
      throw new Error("Invalid FASTAPI_ORIGIN");
    }

    return [
      {
        source: "/api/v1/:path*",
        destination: `${backend}/api/v1/:path*`,
      },
    ];
  },
};
