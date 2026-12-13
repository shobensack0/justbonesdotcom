# just bones. — band website

Static site (plain HTML/CSS/JS, no build step) for GitHub Pages, styled with
[retrostrap](https://retrostrap.dev). Each visit gets a random retro "look".

## Editing content

Almost everything lives in **`site.config.js`**:

- `band`: name, optional tagline, logo, favicon
- `nav`: the top menu. Items link to a page (`page: "music"`) or anywhere else (`url: "..."`).
- `pages`: each page's sections, in order. Section types:
  `feature` (image + button call-to-action), `text`, `spotify`, `youtube`, `shows`, `contact-form`.
  Hide a section with `hidden: true`.
- `contact`: email and social links, shown in the footer on every page
- `themes.retrostrap`: which looks are in the rotation, header style, marquee text, effects

Text supports `**bold**`, `*italic*` and `[link text](https://example.com)`.

Images go in `assets/images/`. Reference them in the config like `assets/images/cover.jpg`.

## Looks

`look: "random"` picks a look per visit, never the same as last time, and keeps it while
the visitor clicks between pages. Set `lookChanges: "page"` to re-roll on every page, or
lock one in with e.g. `look: "midnight"`. Comment out lines in `looks` to drop a look
from the rotation.

Preview a specific look with `?look=` in the URL, e.g. `http://localhost:8080/?look=kawaii`.

## Adding a page

1. Copy `live.html` to e.g. `photos.html` and change `data-page="live"` to `data-page="photos"`.
2. Add a `photos` entry under `pages` in the config (`file: "photos.html"`, a title, sections).
3. Add `{ label: "Photos", page: "photos" }` to `nav`.

## Contact form

A static site can't send email by itself. By default the form opens the visitor's
email app with the message filled in, addressed to `contact.email`. To have it send
directly, create a free form at a service like [Formspree](https://formspree.io) and
paste its endpoint into the contact section's `formEndpoint`.

## Previewing locally

Browsers won't load the site's JavaScript modules from a double-clicked file. Run the
included server instead, then open http://localhost:8080:

```bash
powershell -ExecutionPolicy Bypass -File serve.ps1
```

(VS Code's "Live Server" extension also works.)

## Deploying to GitHub Pages

1. Create a GitHub repo and push this folder to it.
2. In the repo, go to **Settings → Pages**, choose **Deploy from a branch**, and pick `main` and `/ (root)`.
3. The site appears at `https://<username>.github.io/<repo>/` within a minute or so.

All paths are relative, so it works at a `/<repo>/` URL and on a custom domain.

## Trying other themes

`js/main.js` loads `themes/<name>/index.js` and calls its `render(root, config, pageId)`.
To experiment with another retro style, add a folder under `themes/` that exports
`render`, then set `theme` in the config (or preview it with `?theme=<name>`). The
content in `site.config.js` stays the same.

## Files

```
index.html, music.html,   page shells (each just sets data-page)
live.html, contact.html
site.config.js            all the content and settings
js/main.js                loads the active theme
themes/retrostrap/        the retrostrap theme
assets/                   images and icons
serve.ps1                 local preview server
```

Made with [retrostrap](https://retrostrap.dev) (badge in the footer, as the project asks).
