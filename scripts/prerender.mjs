import { readFile, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { App } = await vite.ssrLoadModule("/src/main.jsx");
  const markup = renderToString(createElement(App));
  const html = await readFile("dist/index.html", "utf8");
  const shell = '<div id="root"></div>';
  if (!html.includes(shell)) throw new Error("Missing React root");
  await writeFile("dist/index.html", html.replace(shell, () => `<div id="root">${markup}</div>`));
} finally {
  await vite.close();
}
