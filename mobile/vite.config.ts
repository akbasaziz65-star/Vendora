import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // `@/` is the web project: types, formats, icons and prices have one source.
  resolve: {
    alias: { "@/": root, "~/": fileURLToPath(new URL("./src/", import.meta.url)) },
    dedupe: ["react", "react-dom"],
  },
  server: { fs: { allow: [root] } },
  build: { outDir: "dist", target: "es2022" },
});
