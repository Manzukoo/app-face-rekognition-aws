import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import basicSsl from "@vitejs/plugin-basic-ssl";

// https://vite.dev/config/
export default defineConfig(() => {
  // Carga las variables de entorno (para leer VITE_AWS_API_URL)

  return {
    plugins: [
      react(),
      tailwindcss(), // Tu configuración de Tailwind se mantiene aquí
    ],
    server: {
      allowedHosts: ["888848ef7334.ngrok-free.app"],
      proxy: {
        "/api": {
          target: "http://127.0.0.1:4000", // Asegúrate de tener esto en tu .env
          changeOrigin: true,
          secure: false,
          //rewrite: (path) => path.replace(/^\/api/, ""),
        },
      },
    },
  };
});
