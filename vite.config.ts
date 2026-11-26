import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

export default defineConfig(({ command }) => ({
  plugins: [
    tsConfigPaths(),
    // Use src/server.ts (our SSR error wrapper) as the server entry.
    tanstackStart({ server: { entry: "server" } }),
    viteReact(),
    tailwindcss(),
    // Production server output. On Vercel the target is detected automatically during the build;
    // elsewhere it defaults to a Node server (or pick one: nitro({ preset: "netlify" | ... })).
    ...(command === "build" ? [nitro()] : []),
  ],
}));
