import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://jonathanbell.github.io",
  integrations: [sitemap()],

  // https://docs.astro.build/en/guides/markdown-content/#syntax-highlighting
  markdown: {
    shikiConfig: {
      // Choose from Shiki's built-in themes
      // https://github.com/shikijs/shiki/blob/main/docs/themes.md
      theme: "github-light",
      // Enable word wrap to prevent horizontal scrolling
      wrap: true,
    },
  },
});
