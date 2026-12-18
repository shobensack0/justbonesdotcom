// Retrostrap theme (https://retrostrap.dev): late-90s homepage style.
// Picks one of retrostrap's "looks" per visit.

const VERSION = "0.1.1";
const CDN = `https://cdn.jsdelivr.net/npm/retrostrap@${VERSION}/dist`;

// Subresource-integrity hashes for the pinned version. If you bump VERSION,
// recompute these (or delete an entry to skip the check for that file).
const SRI = {
  "retrostrap.min.css": "sha384-SC+ga2p8hbUPXaRsOxH+EYGbYEdIO7hxwrSdKAXVPtaYJraon45yPLut6JNkyBV+",
  "retrostrap.min.js": "sha384-Ryw9HBQdLuRoSeAz0+JpBQI5qtev8vV49NofDfGt7MC/HV3hYb32RQPKnaI9AOwO",
  "retrostrap-toybox.min.js": "sha384-HnsgaZJwyzLxPLXpeqZx90ib3BHEG4u63m65le2m2c/2YaRbW7r3G3V3dDYPX9tI",
  "themes/bevel.css": "sha384-KjQGxaPA7qiBO1UtwuK6pwUKOBEU6RIStMzdMFuAu/GOsPaO7zQOTNJf+ykgsFtN",
  "themes/bubble.css": "sha384-vr4zMJrR1gITDr4om4orm7+wzSikXmLPWRCoIBPBC8iShih9Dmxnd2s5WKDOyD/I",
  "themes/cosmic.css": "sha384-ip4E0R6kYf2f4wwo6gN4keLbqXhTeyeFokMorPqbksC9UEDpedOVRVSSGWcm6z9T",
  "themes/highcontrast.css": "sha384-i9jqGGJn+L9vwYmNdUqxFaaA+ZDI5fVHy3QJIc4f9OSUyA6xTe0484lwUrHzR2Lr",
  "themes/kawaii.css": "sha384-2Uw5/glQYMCnVbPoBL9yjtSOWZUBokJDyH9xYGxEQDHCti04StMR9AqA1hRhywGF",
  "themes/midnight.css": "sha384-ndHiSg65WpOKFmgpnWUYxGV9kwI3ZVmiec39s9owo9lkJicGisiYMsPJqbb792IM",
  "themes/newspaper.css": "sha384-zZxK14PSbQZhch0ZJhJQjV6oEkT6mjJlRm4pZEQg1s8NBKCUAVrQ+wCRExP1arb+",
  "themes/phosphor.css": "sha384-/zj1vmVnaMUIgdRS2xhtcsL99q3wV1P84ql9PX7VBlifPAxcX4I7n0DOe/zQ9F02",
  "themes/y2k.css": "sha384-nxXYNmVfTN82VP+CZqJzDYVzfIsOq2uU6pKHLVxyneqgf2RP2ipPQtoK06sgE/2w",
};

const ALL_LOOKS = ["classic", "midnight", "bevel", "phosphor", "kawaii", "y2k", "cosmic", "newspaper", "bubble", "highcontrast"];
const LAST_LOOK_KEY = "rs-last-look";       // localStorage: last look shown, to avoid repeats
const SESSION_LOOK_KEY = "rs-session-look"; // sessionStorage: look kept while browsing pages

export async function render(root, config, pageId) {
  const opts = config.themes?.retrostrap ?? {};
  const look = pickLook(opts);

  document.documentElement.dataset.rsTheme = look;
  const widgets = [opts.widgets, opts.lookWidgets?.[look]].filter(Boolean).join(" ");
  if (widgets) document.body.dataset.rsWidgets = widgets;

  await Promise.all([
    loadCss("retrostrap.min.css"),
    look !== "classic" && loadCss(`themes/${look}.css`), // classic ships in the core CSS
    loadCss(new URL("./styles.css", import.meta.url).href, false),
  ]);

  root.innerHTML = layout(config, opts, look, pageId);
  if (opts.fitHeadline !== false) fitOnOneLine(root.querySelector("header h1"));

  root.querySelector("[data-shuffle]")?.addEventListener("click", () => {
    storage(() => sessionStorage.removeItem(SESSION_LOOK_KEY));
    const url = new URL(location.href);
    url.searchParams.delete("look");
    location.href = url.href;
  });
  root.querySelectorAll("form[data-contact]").forEach((form) => wireContactForm(form, config));

  // Retrostrap enhances whatever is in the DOM when it loads; init() is the
  // official re-scan hook and is safe to call again.
  await loadScript("retrostrap.min.js");
  await loadScript("retrostrap-toybox.min.js");
  window.Retrostrap?.init();
}

// Shrinks the headline through retrostrap's allowed sizes (48 → 32 → 24 → 18 → 16px)
// until it fits on one line. Each look has a different font and width, so this is
// measured rather than hard-coded. If even 16px is too wide, it wraps instead.
function fitOnOneLine(el) {
  if (!el) return;
  const sizes = ["rs-font-7", "rs-font-6", "rs-font-5", "rs-font-4", "rs-font-3"];
  const fit = () => {
    el.style.whiteSpace = "nowrap";
    const fits = sizes.some((size) => {
      el.classList.remove(...sizes);
      el.classList.add(size);
      return el.scrollWidth <= el.clientWidth;
    });
    if (!fits) el.style.whiteSpace = "";
  };
  fit();
  document.fonts?.ready.then(fit);
  addEventListener("resize", fit);
}

function pickLook(opts) {
  const pool = (opts.looks?.length ? opts.looks : ALL_LOOKS).filter((l) => ALL_LOOKS.includes(l));
  const fromUrl = new URLSearchParams(location.search).get("look");
  const fromSession = opts.lookChanges !== "page" && storage(() => sessionStorage.getItem(SESSION_LOOK_KEY));

  let look;
  if (ALL_LOOKS.includes(fromUrl)) look = fromUrl;
  else if (ALL_LOOKS.includes(opts.look)) look = opts.look;
  else if (pool.includes(fromSession)) look = fromSession;
  else {
    // Random, but never the same look twice in a row.
    const last = storage(() => localStorage.getItem(LAST_LOOK_KEY));
    const choices = pool.length > 1 ? pool.filter((l) => l !== last) : pool;
    look = choices[Math.floor(Math.random() * choices.length)] || "classic";
  }

  storage(() => localStorage.setItem(LAST_LOOK_KEY, look));
  storage(() => sessionStorage.setItem(SESSION_LOOK_KEY, look));
  return look;
}

// ---------------------------------------------------------------- layout ----

function layout(config, opts, look, pageId) {
  const page = config.pages[pageId];
  const sections = page.sections.filter((s) => !s.hidden);
  const rules = ["rs-hr--groove", "rs-hr--stars"];

  return `
    <a class="rs-skip" href="#main">Skip to content</a>
    <div class="rs-page rs-container">
      <header id="top" class="rs-center">
        ${config.band.logo ? `<img class="jb-logo" src="${esc(config.band.logo)}" alt="">` : ""}
        <h1 class="rs-font-7 ${titleClass(opts.titleStyle)}">${esc(config.band.headline || config.band.name)}</h1>
        ${config.band.tagline ? `<p class="rs-font-4">~ ${esc(config.band.tagline)} ~</p>` : ""}
        ${opts.marquee ? `
          <div class="rs-marquee" data-rs-marquee-speed="normal">
            <span class="rs-marquee__content">${esc(opts.marquee)}</span>
          </div>` : ""}
      </header>

      ${navbar(config, pageId)}

      <hr class="rs-hr rs-hr--rainbow">

      <main id="main">
        ${sections.map((s, i) => `
          ${i ? `<hr class="rs-hr ${rules[i % 2]}">` : ""}
          <section aria-labelledby="s${i}-h">
            <h2 id="s${i}-h">${esc(s.title)}</h2>
            ${(RENDERERS[s.type] ?? renderText)(s, config, i)}
          </section>`).join("")}
      </main>

      ${footer(config, opts, look)}
    </div>`;
}

function navbar(config, pageId) {
  const items = (config.nav ?? []).map((item) => {
    if (item.url) return `<a href="${esc(safeUrl(item.url))}" target="_blank" rel="noopener">${esc(item.label)}</a>`;
    const target = config.pages[item.page];
    if (!target) return "";
    const current = item.page === pageId ? ` aria-current="page"` : "";
    // "./" is the site root, so the address bar shows /  instead of /index.html
    const href = target.file === "index.html" ? "./" : target.file;
    return `<a href="${esc(href)}"${current}>${esc(item.label)}</a>`;
  });
  if (!items.some(Boolean)) return "";
  return `<nav class="rs-navbar" aria-label="Site">${items.join("")}</nav>`;
}

function footer(config, opts, look) {
  const contact = config.contact ?? {};
  return `
    <!-- data-nosnippet: links still count, but Google will not quote this text -->
    <div data-nosnippet><footer class="rs-footer">
      ${contact.email ? `
        <p><img class="jb-inline-icon" src="${CDN}/assets/icon-mail.png" alt="" width="16" height="16">
          <a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a></p>` : ""}
      ${contact.links?.length ? `
        <p>${contact.links.map((l) =>
          `<a href="${esc(safeUrl(l.url))}" target="_blank" rel="me noopener">${l.icon
            ? `<img class="jb-link-icon" src="${esc(l.icon)}" alt="" width="16" height="16">` : ""}${esc(l.label)}</a>`).join(" | ")}</p>` : ""}
      ${config.footer?.copyright ? `<p>${esc(config.footer.copyright)}</p>` : ""}
      ${hitCounter(opts.hitCounter)}
      ${opts.showShuffle ? `
        <p class="rs-font-1">today's look: <strong>${esc(look)}</strong>
          <button type="button" class="rs-btn rs-btn--small" data-shuffle>shuffle</button></p>` : ""}
      <div class="rs-footer__badges">
        <a href="https://retrostrap.dev" target="_blank" rel="noopener">
          <img src="${CDN}/assets/badges/made-with-retrostrap.png" width="88" height="31" alt="made with retrostrap">
        </a>
      </div>
      <p><a class="rs-top" href="#top">^ Top</a></p>
    </footer></div>`;
}

// Retrostrap's odometer in "static" mode: shows a fixed number, counts nothing.
function hitCounter(counter) {
  if (!counter) return "";
  const value = Math.max(0, Number(counter.value) || 0);
  const digits = Math.min(12, Math.max(1, Number(counter.digits) || 6));
  return `
    <p>${counter.label ? `<span class="rs-counter__label">${esc(counter.label)}</span> ` : ""}
      <span data-rs-widgets="hit-counter" data-rs-hit-counter-mode="static"
        data-rs-hit-counter-value="${value}" data-rs-hit-counter-digits="${digits}"></span></p>`;
}

// -------------------------------------------------------------- sections ----

const RENDERERS = {
  feature: renderFeature,
  text: renderText,
  spotify: renderSpotify,
  youtube: renderYoutube,
  shows: renderShows,
  "contact-form": renderContactForm,
  construction: renderConstruction,
  signup: renderSignup,
};

function renderText(s) {
  return `
    ${s.alert ? `<p class="rs-alert rs-alert--info">${rich(s.alert)}</p>` : ""}
    ${paragraphs(s.body)}`;
}

// A big call-to-action: clickable image, a line of text, and a button.
function renderFeature(s) {
  const href = esc(safeUrl(s.url));
  const ext = isExternal(s.url) ? ` target="_blank" rel="noopener"` : "";
  return `
    <div class="rs-panel rs-center">
      ${s.image ? `
        <a href="${href}"${ext} class="jb-feature-image">
          <figure class="rs-figure"><img src="${esc(s.image)}" alt="${esc(s.imageAlt || s.title)}" width="240" height="240"></figure>
        </a>` : ""}
      ${s.text ? `<p>${rich(s.text)}</p>` : ""}
      ${paragraphs(s.body)}
      ${s.button ? `<p><a class="rs-btn rs-btn--large rs-btn--primary" href="${href}"${ext}>${esc(s.button)}</a></p>` : ""}
    </div>`;
}

// The under-construction page: a picture, some text, and a button per social link.
function renderConstruction(s, config) {
  const links = s.showSocials ? config.contact?.links ?? [] : [];
  return `
    <div class="rs-panel rs-center">
      ${(s.images ?? []).map((img) =>
        `<img class="jb-construction-image" src="${esc(img.src)}" alt="${esc(img.alt || "")}">`).join("")}
      ${paragraphs(s.body)}
      ${links.length ? `
        <p class="jb-social-buttons">${links.map((l) =>
          `<a class="rs-btn rs-btn--large" href="${esc(safeUrl(l.url))}" target="_blank" rel="me noopener">${l.icon
            ? `<img class="jb-link-icon" src="${esc(l.icon)}" alt="" width="16" height="16">` : ""}${esc(l.label)}</a>`).join(" ")}</p>` : ""}
    </div>`;
}

function renderSpotify(s) {
  const m = /open\.spotify\.com\/(?:intl-[\w-]+\/)?(artist|album|track|playlist|episode|show)\/(\w+)/.exec(s.url || "");
  if (!m) return note(s.emptyMessage || "Spotify player coming soon.");
  const [, kind, id] = m;
  const height = kind === "track" || kind === "episode" ? 152 : 352;
  return `
    ${paragraphs(s.body)}
    <iframe class="jb-embed" title="${esc(s.title || "Spotify player")}" src="https://open.spotify.com/embed/${kind}/${id}"
      height="${height}" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`;
}

function renderYoutube(s) {
  const videos = (s.videos ?? []).map((v) => ({ ...v, id: youtubeId(v.url) })).filter((v) => v.id);
  if (!videos.length) return note(s.emptyMessage || "Videos coming soon.");
  // One video per row at full page width; a direct link underneath in case
  // the embed is blocked (privacy extensions, school/work networks).
  return `
    ${paragraphs(s.body)}
    ${videos.map((v) => `
      <div class="rs-panel">
        ${v.title ? `<h3 class="rs-panel__title">${esc(v.title)}</h3>` : ""}
        <div class="jb-video">
          <iframe title="${esc(v.title || "YouTube video")}" src="https://www.youtube.com/embed/${v.id}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
        </div>
        <p class="rs-font-1"><a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">Watch on YouTube</a></p>
      </div>`).join("")}`;
}

function renderShows(s) {
  const today = new Date().toISOString().slice(0, 10);
  const shows = (s.shows ?? [])
    .filter((show) => !s.hidePast || show.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!shows.length) return note(s.emptyMessage || "No shows right now.");

  return `
    <table class="rs-table rs-table--striped">
      <thead>
        <tr><th scope="col">Date</th><th scope="col">City</th><th scope="col">Venue</th><th scope="col">Tickets</th></tr>
      </thead>
      <tbody>
        ${shows.map((show) => `
          <tr>
            <th scope="row">${esc(formatDate(show.date))}</th>
            <td>${esc(show.city)}</td>
            <td>${esc(show.venue)}</td>
            <td>${show.tickets ? `<a href="${esc(safeUrl(show.tickets))}" target="_blank" rel="noopener">Tickets</a>` : "&mdash;"}</td>
          </tr>`).join("")}
      </tbody>
    </table>`;
}

function renderContactForm(s, config, i) {
  const id = (name) => `cf${i}-${name}`;
  return `
    ${paragraphs(s.body)}
    <form class="rs-panel" data-contact data-endpoint="${esc(s.formEndpoint || "")}">
      <div class="rs-form-table">
        <label for="${id("name")}">Name</label>
        <input class="rs-input" id="${id("name")}" name="name" required autocomplete="name">
        <label for="${id("email")}">Your email</label>
        <input class="rs-input" id="${id("email")}" name="email" type="email" required autocomplete="email">
        <label for="${id("message")}">Message</label>
        <textarea class="rs-textarea" id="${id("message")}" name="message" rows="6" required></textarea>
        <div class="rs-form-table__full">
          <button class="rs-btn rs-btn--primary" type="submit">Send</button>
        </div>
      </div>
      <div data-status role="status" aria-live="polite"></div>
    </form>`;
}

// Mailing-list signup: same look and sending as the contact form.
function renderSignup(s, config, i) {
  const id = (name) => `su${i}-${name}`;
  return `
    ${paragraphs(s.body)}
    <form class="rs-panel" data-contact="signup" data-endpoint="${esc(s.formEndpoint || "")}"
      data-thanks="${esc(s.thanks || "")}">
      <div class="rs-form-table">
        <label for="${id("name")}">Name</label>
        <input class="rs-input" id="${id("name")}" name="${esc(s.nameField || "name")}" autocomplete="name">
        <label for="${id("email")}">Your email</label>
        <input class="rs-input" id="${id("email")}" name="${esc(s.emailField || "email")}" type="email" required autocomplete="email">
        <div class="rs-form-table__full">
          <button class="rs-btn rs-btn--primary" type="submit">${esc(s.button || "Sign up")}</button>
        </div>
      </div>
      <div data-status role="status" aria-live="polite"></div>
    </form>`;
}

// Static sites can't send mail, so either POST to a form service (if an
// endpoint is configured) or hand the message to the visitor's email app.
function wireContactForm(form, config) {
  const status = form.querySelector("[data-status]");
  const to = config.contact?.email || "";
  const show = (kind, html) => { status.innerHTML = `<p class="rs-alert rs-alert--${kind}">${html}</p>`; };
  const signup = form.dataset.contact === "signup";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const endpoint = form.dataset.endpoint;

    if (!endpoint) {
      const email = form.querySelector("input[type=email]").value;
      const name = form.querySelector("input[autocomplete=name]")?.value;
      const from = name ? `${name} <${email}>` : email;
      const subject = signup ? "Mailing list signup" : `Website message from ${data.get("name")}`;
      const body = signup
        ? `Please add me to the ${config.band?.name ?? ""} mailing list:\n\n${from}`
        : `${data.get("message")}\n\n${from}`;
      location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      show("info", `Your email app should open with the ${signup ? "signup" : "message"} ready to send. If it doesn't, write to
        <a href="mailto:${esc(to)}">${esc(to)}</a>.`);
      return;
    }

    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      const res = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(res.status);
      // Some services (e.g. Kit) answer 200 with { status: "failed" } on errors
      const reply = await res.json().catch(() => null);
      if (reply?.status && reply.status !== "success") throw new Error(reply.status);
      form.reset();
      show("info", esc(form.dataset.thanks || (signup ? "Thanks for signing up!" : "Thanks! Your message was sent.")));
    } catch {
      show("error", `Sorry, that didn't go through. You can email us at <a href="mailto:${esc(to)}">${esc(to)}</a>.`);
    } finally {
      button.disabled = false;
    }
  });
}

// --------------------------------------------------------------- helpers ----

// Minimal formatting for config text: **bold**, *italic*, [label](url).
function rich(text = "") {
  return esc(text)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => {
      const ext = isExternal(url) ? ` target="_blank" rel="noopener"` : "";
      return `<a href="${safeUrl(url)}"${ext}>${label}</a>`;
    })
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>");
}

function paragraphs(body = []) {
  return [].concat(body).map((p) => `<p>${rich(p)}</p>`).join("");
}

function note(text) {
  return `<p class="rs-note">${rich(text)}</p>`;
}

function youtubeId(url = "") {
  const m = /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/.exec(url);
  return m ? m[1] : /^[\w-]{11}$/.test(url) ? url : null;
}

function titleClass(style = "rainbow") {
  if (style === "rainbow") return "rs-rainbow";
  if (["fire", "ice", "toxic"].includes(style)) return `rs-gradient-text rs-gradient-text--${style}`;
  return "";
}

function formatDate(iso) {
  const d = new Date(`${iso}T12:00:00`);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

function isExternal(url = "") {
  return /^https?:/i.test(url);
}

function safeUrl(url = "") {
  return /^(https?:|mailto:|\/|\.|#|[\w-]+(\/|\.html))/i.test(url) ? url : "#";
}

function esc(text = "") {
  return String(text).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

// Browser storage can be blocked (private mode, settings); never let it break the page.
function storage(fn) {
  try { return fn(); } catch { return null; }
}

function loadCss(file, fromCdn = true) {
  return new Promise((resolve) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = fromCdn ? `${CDN}/${file}` : file;
    if (fromCdn && SRI[file]) { link.integrity = SRI[file]; link.crossOrigin = "anonymous"; }
    link.onload = link.onerror = resolve; // never block the page on a stylesheet
    document.head.append(link);
  });
}

function loadScript(file) {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = `${CDN}/${file}`;
    if (SRI[file]) { script.integrity = SRI[file]; script.crossOrigin = "anonymous"; }
    script.onload = script.onerror = resolve;
    document.head.append(script);
  });
}
