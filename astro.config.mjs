import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://jakereck.com",
  // S3 serves /architecture/ from architecture/index.html, so every link ends in a slash.
  trailingSlash: "always",
  // Keep the spaces between inline elements.
  compressHTML: true,
  integrations: [sitemap()],
  markdown: { shikiConfig: { theme: "github-light" } },
});
