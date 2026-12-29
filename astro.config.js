import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://jonathanbell.github.io",
  integrations: [sitemap()],

  // https://docs.astro.build/en/guides/markdown-content/#syntax-highlighting
  markdown: {
    shikiConfig: {
      theme: "github-light",
      wrap: true,
    },
  },
});
