import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // El servidor escucha solo en este equipo; se puede abrir por cualquiera de los dos nombres.
  allowedDevOrigins: ["localhost", "127.0.0.1"],
  devIndicators: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
