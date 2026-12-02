import { useSyncExternalStore } from "react";

export type SiteTheme = "light" | "dark";

/** Starlight's ThemeSelect sets `data-theme` on `<html>` and has no JS API or
 * event, so watch the attribute instead. Replaces Docusaurus's `useColorMode`. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

const getSnapshot = (): SiteTheme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

export function useSiteTheme(): SiteTheme {
  return useSyncExternalStore(subscribe, getSnapshot, () => "light");
}
