// Build-time entry: renders pages to HTML for scripts/prerender.mjs.
import React from "react";
import { renderToString } from "react-dom/server";
import App from "./App";

export function render(url: string): string {
  return renderToString(<App url={url} />);
}

export { PAGE_PATHS, PUBLIC_PAGES, SITE_URL } from "./lib/routes";
export { FAQ_ITEMS } from "./data/initialData";
