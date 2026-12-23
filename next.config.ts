import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Hay más proyectos en la carpeta padre: fija aquí la raíz.
  turbopack: { root: __dirname },
};

export default nextConfig;
