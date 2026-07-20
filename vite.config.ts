import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

// `base` is set for GitHub Pages project sites (served under /<repo>/).
// Override with BASE_PATH when deploying elsewhere (e.g. "/" for a root domain).
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH ?? "/semantic-search-lab/",
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
})
