// Theme-agnostic bootstrap: hands rendering off to the selected theme in
// /themes/<name>/index.js. Every theme exports `render(rootElement, config, pageId)`.
// The page <title>, description, and link-preview tags are written into each
// HTML file by update-seo.ps1 (crawlers don't run JavaScript), so not set here.

import config from "../site.config.js";

const params = new URLSearchParams(location.search);
const themeName = params.get("theme") || config.theme;
const pageId = document.body.dataset.page || "home";
const page = config.pages[pageId];
const root = document.getElementById("root");

try {
  if (!page) throw new Error(`No page "${pageId}" in site.config.js`);
  if (!/^[a-z0-9-]+$/i.test(themeName)) throw new Error(`Invalid theme name "${themeName}"`);
  const theme = await import(`../themes/${themeName}/index.js`);
  await theme.render(root, config, pageId);
} catch (err) {
  console.error(err);
  root.innerHTML = "";
  const msg = document.createElement("pre");
  msg.id = "boot";
  msg.textContent = `Could not load the page.\n\n${err.message}`;
  root.append(msg);
}
