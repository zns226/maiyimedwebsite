import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

function adminSpaFallback(): Plugin {
  return {
    name: "admin-spa-fallback",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url ?? "";
        if (url === "/admin" || url.startsWith("/admin?")) {
          req.url = "/admin.html";
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), adminSpaFallback()],
  define: {
    // 避免 admin 浏览器包因误读 Node process 而白屏
    "process.env.SITE_ORIGIN": JSON.stringify(process.env.SITE_ORIGIN ?? ""),
  },
  server: {
    watch: {
      ignored: ["**/.tmp*", "**/.tmp-*.html", "**/.tmp-*.txt", "**/.tmp-*.xml"],
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(rootDir, "index.html"),
        admin: path.resolve(rootDir, "admin.html"),
      },
    },
  },
});
