import type NextConfig from "next";

const ODOO_URL = process.env.ODOO_URL ?? "http://localhost:8069";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["172.17.1.48"],
  devIndicators: false,
  async rewrites() {
    return {
      // beforeFiles corre ANTES dos ficheiros estáticos de public/
      beforeFiles: [
        {
          // Intercepta /admin/index.html antes de servir o ficheiro estático
          source: "/admin/index.html",
          destination: "/api/admin-ui",
        },
        {
          // Intercepta config.prebuild.jsx para remover clientId/token
          // e forçar modo local sem autenticação
          source: "/admin/@fs/app/tina/__generated__/config.prebuild.jsx",
          destination: "/api/tina-config",
        },
        {
          // Proxy dos assets internos do Vite referenciados como /admin/*
          // (exceto index.html que é tratado acima)
          source: "/admin/:path*",
          destination: "http://localhost:4001/admin/:path*",
        },
        {
          // Proxy dos assets do Vite dev server do TinaCMS (/@react-refresh, /@vite/*)
          source: "/tina-dev/:path*",
          destination: "http://localhost:4001/:path*",
        },
      ],
      afterFiles: [
        {
          // Proxy /api/odoo/* → Odoo (evita CORS)
          source: "/api/odoo/:path*",
          destination: `${ODOO_URL}/:path*`,
        },
      ],
      fallback: [],
    };
  },
};

export default nextConfig;
