// Theme-agnostic bootstrap: hands rendering off to the selected theme in
// /themes/<name>/index.js. Every theme exports `render(rootElement, config, pageId)`.
// The page <title>, description, and link-preview tags are written into each
// HTML file by update-seo.ps1 (crawlers don't run JavaScript), so not set here.

import config from "../site.config.js";

const params = new URLSearchParams(location.search);
const themeName = params.get("theme") || config.theme;
let pageId = document.body.dataset.page || "home";
const root = document.getElementById("root");

// Under construction: the home page shows the construction page, other pages
// send visitors there, and the 404 page stays (without the nav).
const uc = config.underConstruction;
if (uc?.on) {
  if (pageId !== "home" && pageId !== "notfound") {
    location.replace("./");
    await new Promise(() => {}); // stop here while the browser navigates
  }
  config.nav = [];
  if (pageId === "home") {
    pageId = "construction";
    const sections = [{ ...uc, type: "construction" }];
    if (uc.signup?.on) sections.push({ ...uc.signup, type: "signup" });
    config.pages.construction = { file: "index.html", sections };
  }
  for (const opts of Object.values(config.themes ?? {})) {
    if (uc.marquee !== undefined) opts.marquee = uc.marquee;
  }
}
const page = config.pages[pageId];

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
