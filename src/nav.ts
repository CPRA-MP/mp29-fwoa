/** Top-level site navigation, shared by the header, the mobile menus and the
 * footer. Paths are relative to the site base. */
export const navLinks = [
  { label: "Overview", path: "#overview" },
  { label: "Model Results", path: "results/" },
  { label: "Modeling Approach", path: "modeling-approach/" },
  { label: "Technical Details", path: "technical-details/" },
];

const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");

export const withBase = (path: string) => base + path;

/** `"page"` for the current page, `"true"` for the section containing it. */
export function currentState(path: string, pathname: string) {
  const href = withBase(path.replace(/#.*$/, ""));
  if (pathname === href) return "page";
  if (href !== base && pathname.startsWith(href)) return "true";
  return undefined;
}
