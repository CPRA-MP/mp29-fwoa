import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineMdastPlugin } from "satteri";

/** Rewrites relative links to other Markdown files (`../results/land-water.md#x`)
 * into the page URLs Starlight serves them at (`/mp29-fwoa/results/land-water/#x`),
 * the way Docusaurus resolved file links. Source links keep working on GitHub.
 * Markdown outside the docs (the overview story) can link into them the same way. */
export function mdLinks({ docsDir, base }) {
  return (ctx) => {
    if (!ctx.fileURL) return null;
    const fromDir = path.dirname(fileURLToPath(ctx.fileURL));
    return defineMdastPlugin({
      name: "md-links",
      link(node, visit) {
        const m = /^(?![a-z]+:|\/|#)([^#?]+)\.mdx?(#.*)?$/i.exec(node.url);
        if (!m) return;
        const rel = path.relative(docsDir, path.resolve(fromDir, m[1]));
        // Only pages Starlight serves; other Markdown (the story) isn't routed.
        if (rel.startsWith("..") || path.isAbsolute(rel)) return;
        let slug = rel.split(path.sep).join("/").toLowerCase();
        slug = slug.replace(/(^|\/)index$/, "");
        const url = `${base.replace(/\/$/, "")}/${slug}${slug ? "/" : ""}${m[2] ?? ""}`;
        visit.setProperty(node, "url", url);
      },
    });
  };
}
