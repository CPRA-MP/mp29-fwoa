// @ts-check
import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { satteri } from "@astrojs/markdown-satteri";
import mermaid from "astro-mermaid";
import { mdLinks } from "./plugins/md-links.mjs";

const base = "/mp29-fwoa";
const docsDir = fileURLToPath(new URL("./src/content/docs", import.meta.url));

// The Docusaurus site served the docs under /plan/; send those URLs to the
// same pages at the top level.
const planRedirects = Object.fromEntries(
  readdirSync(docsDir, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.mdx?$/.test(file))
    .map((file) => file.split(path.sep).join("/").replace(/\.mdx?$/, "").replace(/(^|\/)index$/, ""))
    .map((slug) => [`/plan/${slug}/`, `${base}/${slug}/`]),
);

// Pages that were renamed or removed (December 2026 content update).
const movedPages = Object.fromEntries(
  [
    ["results/vegetation-habitat", "results/vegetation"],
    ["results/regional-outputs", "results"],
    ["technical-details", "taking-action"],
  ].flatMap(([from, to]) => [
    [`/${from}/`, `${base}/${to}/`],
    [`/plan/${from}/`, `${base}/${to}/`],
  ]),
);

export default defineConfig({
  site: "https://cpra-mp.github.io",
  base,
  trailingSlash: "always",
  redirects: { ...planRedirects, ...movedPages },
  markdown: {
    processor: satteri({
      // `## Heading {#id}` custom heading IDs (Docusaurus used `{/* #id */}`).
      features: { headingAttributes: true },
      mdastPlugins: [mdLinks({ docsDir, base })],
    }),
  },
  integrations: [
    // Must come before Starlight so its remark/Sätteri transform runs first.
    mermaid({ autoTheme: true }),
    starlight({
      title: "Exploring a Future Without Action",
      // Single-color seal from the mockups (LOGO-cpra-redraw-WHITE.pdf), in each
      // theme's text color.
      logo: {
        light: "./src/assets/logo-light.svg",
        dark: "./src/assets/logo-dark.svg",
        alt: "Coastal Protection and Restoration Authority of Louisiana",
      },
      favicon: "/img/favicon.png",
      editLink: { baseUrl: "https://github.com/CPRA-MP/mp29-fwoa/edit/main/" },
      customCss: ["./src/styles/global.css"],
      sidebar: [
        { label: "Model Results", items: [{ autogenerate: { directory: "results" } }] },
        { label: "Modeling Approach", items: [{ autogenerate: { directory: "modeling-approach" } }] },
        { label: "Taking Action", items: [{ autogenerate: { directory: "taking-action" } }] },
      ],
      components: {
        Header: "./src/components/starlight/Header.astro",
        MobileMenuFooter: "./src/components/starlight/MobileMenuFooter.astro",
        PageFrame: "./src/components/starlight/PageFrame.astro",
      },
    }),
    react(),
  ],
  vite: {
    plugins: [tailwindcss()],
    // @astrojs/react-renderer lists react-dom/client for pre-bundling, but it
    // doesn't end up in the dev optimizer's deps. The dev server then serves
    // react-dom's CommonJS client.js raw, and every React island fails to
    // hydrate ("does not provide an export named 'createRoot'"). Production
    // builds are unaffected.
    optimizeDeps: { include: ["react-dom/client"] },
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
      dedupe: ["react", "react-dom", "jotai", "jotai-effect", "jotai-scope"],
    },
  },
});
