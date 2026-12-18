// ============================================================================
//  SITE CONFIG — edit this file to change the band name, copy, links, shows,
//  images, and the site's look. No other code changes needed.
//
//  Paths to images/audio are relative to the site root (where index.html is).
//
//  Text formatting (anywhere you see `body` or `text`):
//    **bold**   *italic*   [link text](https://example.com)
//  Each string in a `body` list is its own paragraph.
// ============================================================================

// Band name, title, email, socials, and SEO settings live in site.json (one place
// for both the site and search engines). These values come from there.
const site = await fetch(new URL("./site.json", import.meta.url)).then((r) => r.json());
const BAND_NAME = site.bandName;
const SITE_TITLE = site.siteTitle;
const BANDCAMP = site.bandcamp;

export default {
  // Which folder in /themes renders the site. Override with ?theme=<name>.
  theme: "retrostrap",

  band: {
    name: BAND_NAME,
    headline: SITE_TITLE, // big text at the top of every page
    tagline: "", // optional line under the headline ("" = hidden)
    logo: "assets/images/logo.svg",
  },

  // Options for each theme. Themes ignore options that aren't theirs.
  themes: {
    retrostrap: {
      // "random" picks one of `looks` on every visit (never the same one twice
      // in a row). Or set a single name, e.g. "midnight", to lock it in.
      // Preview any look with ?look=<name> in the URL.
      look: "random",
      // With "random": "visit" keeps one look while someone clicks between
      // pages (new look next visit); "page" re-rolls on every page load.
      lookChanges: "visit",

      // Looks in the random rotation. Comment a line out (//) to exclude it.
      looks: [
        "classic",      // 1996 browser default: gray page, Times, blue links
        "midnight",     // GeoCities after dark: starfield, neon text
        "bevel",        // Windows 95 desktop: teal + silver chrome
        "phosphor",     // green terminal on black
        "kawaii",       // pastel glitter shrine, hearts, Comic Sans
        "y2k",          // millennium chrome, Impact headings
        "cosmic",       // deep-purple starry void
        "newspaper",    // 1997 broadsheet, black and white
        "bubble",       // candy-plastic 2001 desktop
        "highcontrast", // accessibility look: black on white, big text
      ],

      // Extra toybox effects that switch on with a particular look.
      // Available: crt sparkle snowfall starfield neko cursor-trail kugeln smilies …
      lookWidgets: {
        phosphor: "crt",
        kawaii: "sparkle",
      },
      // Effects that run on every look ("" for none)
      widgets: "",

      // Big header text style: rainbow | fire | ice | toxic | plain
      titleStyle: "rainbow",
      // Shrink the big header text so it always fits on one line
      fitHeadline: true,
      // Scrolling text under the header ("" to hide)
      marquee: "new EP out now ~ thanks for stopping by",
      // Show the "today's look: ___ [shuffle]" line in the footer
      showShuffle: true,
      // Retro hit counter in the footer. It's a fixed number, not a real count.
      // Set to null to hide it.
      hitCounter: { value: 666, digits: 6, label: "You are visitor number" },
    },
  },

  // The under-construction page. Turn it on/off with "underConstruction" in
  // site.json. While on, every page shows this instead (no nav), and the
  // other pages send visitors to the home page.
  underConstruction: {
    on: site.underConstruction === true,
    title: "Under Construction",
    // Shown top to bottom, at their own size (shrunk to fit small screens)
    images: [
      { src: "assets/images/construct.gif", alt: "Sorry - under construction" },
      { src: "assets/images/construct2.gif", alt: "Under construction" },
    ],
    body: [
      `**${BAND_NAME}** is a three piece rock band from philly.`,
      "find us online:",
    ],
    // Shows a big button for each link in site.json "socials"
    showSocials: true,
    // Replaces the scrolling text under the header ("" to hide)
    marquee: "under construction ~ check back soon ~ thanks for stopping by",

    // Mailing-list signup under the construction section. on: false hides it.
    signup: {
      on: true,
      title: "Mailing List",
      body: ["Be the first to know when we put out music or play a show."],
      button: "Sign me up!",
      // Where signups go: your Kit form (Kit > Grow > Landing Pages & Forms).
      // "" = demo mode: the visitor's email app opens a signup email to
      // contact.email instead.
      formEndpoint: "https://app.kit.com/forms/10351202/subscriptions",
      // Field names Kit expects (other services may want "email" and "name")
      emailField: "email_address",
      nameField: "fields[first_name]",
      // Shown after signing up. Kit emails new signups a link to confirm first.
      thanks: "Almost done! Check your email and click the link to confirm.",
    },
  },

  // Top navigation, in order. `page` links to one of the pages below;
  // `url` links somewhere else (opens in a new tab).
  nav: [
    { label: "Home", page: "home" },
    { label: "Music", page: "music" },
    { label: "Merch", url: `${BANDCAMP}/merch` },
    { label: "Live", page: "live" },
    { label: "Contact", page: "contact" },
  ],

  // Each page is an HTML file in the site root whose <body data-page="..."> matches
  // the key here. Sections render in order.
  // Section types: feature | text | spotify | youtube | shows | contact-form
  pages: {
    home: {
      file: "index.html",
      sections: [
        {
          type: "feature",
          title: "NEW EP AVAILABLE",
          image: "assets/images/justbones_ep_cover-600.jpg",
          imageAlt: "just bones 1 EP cover art",
          text: "**just bones 1** is out now on Bandcamp.",
          button: "Listen now!",
          url: BANDCAMP,
        },
        {
          type: "text",
          title: "About",
          body: [
            `**${BAND_NAME}** is a band from philly.`,
          ],
        },
      ],
    },

    music: {
      file: "music.html",
      sections: [
        {
          type: "spotify",
          title: "Listen on Spotify",
          // Paste any Spotify artist/album/track/playlist link.
          // (Placeholder: Spotify's "Today's Top Hits" playlist.)
          url: "https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M",
          emptyMessage: "Spotify player coming soon.",
        },
        {
          type: "youtube",
          title: "Videos",
          // Paste YouTube links (watch, youtu.be, or shorts). One player each.
          // (Placeholders: YouTube's first-ever upload.)
          emptyMessage: "Videos coming soon.",
          videos: [
            { title: "Video one", url: "https://www.youtube.com/watch?v=jNQXAC9IVRw" },
            { title: "Video two", url: "https://www.youtube.com/watch?v=jNQXAC9IVRw" },
          ],
        },
      ],
    },

    live: {
      file: "live.html",
      sections: [
        {
          type: "shows",
          title: "Upcoming events",
          hidePast: true,
          emptyMessage: "No Shows Announced Yet",
          // date format: YYYY-MM-DD. Leave tickets "" if there's no link.
          shows: [
            // { date: "2027-03-14", city: "Somewhere, USA", venue: "The Venue", tickets: "https://example.com" },
          ],
        },
      ],
    },

    contact: {
      file: "contact.html",
      sections: [
        {
          type: "contact-form",
          title: "Contact Us",
          body: ["Booking, press, or just saying hi? Drop us a line."],
          // Messages go to `contact.email` (below). Static sites can't send
          // email by themselves, so by default the form opens the visitor's
          // email app with the message filled in. To have it send directly,
          // sign up for a form service (e.g. formspree.io) and paste its
          // endpoint URL here.
          formEndpoint: "",
        },
      ],
    },

    // 404 page: GitHub Pages shows it for any address that doesn't exist.
    notfound: {
      file: "404.html",
      sections: [
        {
          type: "feature",
          title: "404: Page Not Found",
          image: "assets/images/construct2.gif",
          imageAlt: "Under construction",
          text: "This page has been picked clean. Nothing left but bones.",
          button: "Take me home",
          url: "./",
        },
      ],
    },
  },

  // Footer email + social links, and the contact form's address. Edit them in site.json.
  contact: {
    email: site.email,
    links: site.socials,
  },

  footer: {
    copyright: `© ${BAND_NAME} 2026`,
  },
};
