// Theme-agnostic bootstrap: applies site-wide metadata from the config, then
// hands rendering off to the selected theme in /themes/<name>/index.js.
// Every theme exports `render(rootElement, config, pageId)`.

import config from "../site.config.js";

const params = new URLSearchParams(location.search);
const themeName = params.get("theme") || config.theme;
const pageId = document.body.dataset.page || "home";
const page = config.pages[pageId];
const root = document.getElementById("root");

const siteTitle = config.meta?.title || config.band.name;
document.title = page && pageId !== "home" ? `${page.title} · ${siteTitle}` : siteTitle;
document.querySelector('meta[name="description"]')
  .setAttribute("content", config.meta?.description || "");
if (config.band.favicon) {
  document.querySelector('link[rel="icon"]').setAttribute("href", config.band.favicon);
}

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
