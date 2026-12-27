import { existsSync } from "node:fs";

// The toolkit serves an interactive HTML document from its GET handler.
// Do not treat arbitrary API handlers as navigable pages.
export function hasSitePage(href: string): boolean {
  const path = href.split(/[?#]/)[0];
  if (path === "/learn/equity-toolkit") {
    return existsSync("app/learn/equity-toolkit/route.ts") && existsSync("public/equity-analysis/index.html");
  }
  return existsSync(`app${path === "/" ? "" : path}/page.tsx`);
}
