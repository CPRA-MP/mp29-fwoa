import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineMdastPlugin } from "satteri";

/** Rewrites relative links to other Markdown files (`../results/land-water.md#x`)
 * into the page URLs Starlight serves them at (`/mp29-fwoa/results/land-water/#x`),
 * the way Docusaurus resolved file links. Source links keep working on GitHub. */
export function mdLinks({ docsDir, base }) {
  return (ctx) => {
    if (!ctx.fileURL) return null;
    const fromDir = path.dirname(fileURLToPath(ctx.fileURL));
    if (!fromDir.startsWith(docsDir)) return null;
    return defineMdastPlugin({
      name: "md-links",
      link(node, visit) {
        const m = /^(?![a-z]+:|\/|#)([^#?]+)\.mdx?(#.*)?$/i.exec(node.url);
        if (!m) return;
        let slug = path
          .relative(docsDir, path.resolve(fromDir, m[1]))
          .split(path.sep)
          .join("/")
          .toLowerCase();
        slug = slug.replace(/(^|\/)index$/, "");
        const url = `${base.replace(/\/$/, "")}/${slug}${slug ? "/" : ""}${m[2] ?? ""}`;
        visit.setProperty(node, "url", url);
      },
    });
  };
}
