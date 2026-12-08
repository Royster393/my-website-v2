# Joel Roy — Personal Website

Plain HTML, CSS and JavaScript. No build step, no dependencies.

## File Structure

```
my-website-v2/
├── index.html              ← Main page (only HTML file needed)
├── README.md
├── CNAME                   ← Custom domain for GitHub Pages
│
├── css/
│   ├── reset.css           ← Reset, [hidden] rule, reduced-motion safety
│   ├── variables.css       ← Design tokens: dark + light themes, fonts, spacing
│   ├── base.css            ← Body, sections, shared utilities
│   ├── ambient.css         ← Background glow + grid, scroll bar, card glow, marquee
│   ├── nav.css             ← Sticky navbar, search button, theme toggle
│   ├── hero.css            ← Hero + typing terminal
│   ├── portfolio.css       ← Project filter tabs + cards
│   ├── skills.css          ← Skills list
│   ├── blog.css            ← Blog list + reading modal
│   ├── about.css           ← About / bio
│   ├── contact.css         ← Contact form & links
│   ├── footer.css          ← Footer
│   ├── palette.css         ← Ctrl/⌘+K command palette + toast
│   ├── responsive.css      ← Tablet & mobile layout
│   └── animations.css      ← ALL motion (keyframes + entrances + scroll reveals)
│
├── js/
│   ├── theme.js            ← Light/dark toggle (saved in localStorage)
│   ├── nav.js              ← Mobile menu, active link, nav border on scroll
│   ├── animations.js       ← Calm scroll-reveal
│   ├── contact.js          ← Form validation & submission
│   ├── terminal.js         ← Typing terminal in the hero
│   ├── projects.js         ← Project filter tabs
│   ├── effects.js          ← Scroll bar, cursor grid/glow, magnetic buttons
│   ├── main.js             ← Blog posts + modal, smooth scroll
│   └── palette.js          ← Command palette
│
└── assets/
    ├── images/             ← Logos and photos (Joel-640/1280.jpg are the web-sized portraits)
    └── videos/             ← pc-build.mp4 (used in the Royster blog post)
```

## Features

- **Light / dark theme** — button in the nav. Follows the visitor's system setting until they pick one; the choice is remembered.
- **Command palette** — `Ctrl + K` (`⌘ K` on Mac), or `/`. Jump to a section, filter projects, open a blog post, follow a link, copy the email, or toggle the theme. It builds its list from the page itself.
- **Project filters** — All / Data / Security / Web / Creative. Each card in `index.html` has a `data-category` attribute; add `card--wide` to feature a card across two columns.
- **Alive, but minimal** — soft drifting glow and a faint grid behind everything; the grid lights up around your cursor; cards glow along their border following the mouse; the name slides in word by word with a highlight sweeping across "Roy"; a scrolling tech marquee; skills pop in one by one; the photo frame morphs softly; a thin progress bar tracks scrolling.
- **Animations toggle** — footer button (or palette → "Turn animations on / off"). By default it follows the system "reduce motion" setting, and the visitor's choice is remembered. Everything autonomous is gated by `html[data-motion="full"]` in `css/animations.css`; hover effects stay either way.
- **Circular theme switch** — the light/dark change ripples out from the toggle button (browsers with View Transitions; others get a fade).
- **Typing terminal** — hero intro. Edit the lines in `index.html` (`#heroTerminal`), keep the `data-text` attribute equal to the command text. Click it to skip. Hidden automatically for "reduce motion".

## Common Edits

**Add a project:** copy an existing `<article class="card" data-category="…">` in the `#cardsGrid`, change the text, and set `data-category` to `data`, `security`, `web` or `creative`. The filter tabs and their counts update by themselves.

**Add a blog post:**
1. Add an `<article class="blog-card" data-post="your-id">` at the top of `.blog-stack` in `index.html`
2. Add a matching `'your-id': { title, html }` entry to `blogData` in `js/main.js`

**Add a link to the command palette:** give any `<a>` a `data-palette="Label"` attribute.

**Dial the motion up or down:** all keyframes and timings are in `css/animations.css` (orb speed `drift1-3`, marquee `44s`, entrance delays are the `--d` values in the hero markup). Background glow strength is `--orb-opacity` in `css/variables.css`.

**Change colours:** everything lives in `css/variables.css` — `[data-theme="dark"]` and `[data-theme="light"]` blocks. The palette is teal → blue → indigo: `--color-accent` is the solid teal (links, labels), `--gradient` is the brand gradient (name, progress bar, underlines), `--gradient-btn` is for filled buttons, and `--orb-1/2/3` colour the background glow. The logo and favicon SVGs use the same three colours.

## How to Deploy

GitHub Pages (this repo): push to `main`; Settings → Pages → Deploy from branch. The `CNAME` file keeps the custom domain.

Any other host: upload the folder contents so `index.html` is at the root.

## Contact Form Setup (Formspree — free tier)
1. Go to https://formspree.io and create a free account
2. Create a new form, copy the endpoint URL
3. Open `js/contact.js`, paste your URL into `FORMSPREE_URL`
4. Uncomment the fetch block under "Option A"
