# Component Architecture

## Overview

This document maps the component structure, client/server boundaries, and shared patterns for the Jeffrey Emanuel personal site.

## Tech Stack
- Next.js 16 (App Router)
- React 19
- Tailwind CSS v4
- Framer Motion for the few places that animate
- Three.js for the interactive articles

## Client vs Server Components

Pages and sections are Server Components unless they need state or browser APIs. Keep `"use client"` on the smallest interactive piece, not the page.

### Client Components ("use client")

| Component | Purpose |
|-----------|---------|
| `client-shell.tsx` | Header, footer, and lazily loaded search and shortcuts dialogs |
| `site-header.tsx` | Navigation, search and theme buttons, mobile menu |
| `consulting-intake-form.tsx` | Consulting inquiry form (sends through `app/api/consulting`, or hands off to the visitor's email app when that is not configured) |
| `contribution-chart.tsx` | Homepage chart of daily GitHub contributions |
| `analytics.tsx` | Google Analytics, `trackEvent`, and link click tracking |
| `command-palette.tsx` | Cmd+K search |
| `tldr-tool-grid.tsx`, `tldr-tool-card.tsx` | Searchable tool list on `/tldr` |
| `flywheel-visualization.tsx` | Interactive diagram on `/projects` |
| `bottom-sheet.tsx` | Mobile sheet used by diagrams and article tooltips |
| `app/projects/(index)/page.tsx`, `app/tldr/page.tsx` | Filtering and search state |

### Server Components

| Component | Purpose |
|-----------|---------|
| `section-shell.tsx` | Page section: heading, intro and spacing |
| `hero.tsx` | Homepage headline, opening picture and numbers |
| `featured-sites.tsx` | Every live site: `SiteTiles` (a picture each) for commercial work, `SiteGroups` (a picture per group) for the rest |
| `stats-grid.tsx` | Headline numbers |
| `project-card.tsx` | Project index entry |
| `writing-card.tsx` | `WritingPoster` (featured essays; the lead one is orange) and `WritingCard` (archive list entry) |
| `thread-card.tsx` | Ruled list entry for an X thread |
| `timeline.tsx` | Career timeline |

## Layout: `SectionShell`

Every page section uses it. The first section on a page passes `headingLevel={1}`.

- `layout="stack"` (default): heading above content.
- `layout="split"`: heading in a sticky left column, content on the right (stacks on phones).
- `aside`: content that belongs beside the heading, such as buttons.

## Styling

Colour, radius and type tokens are documented in the table at the top of `app/globals.css`. Read it before touching colours.

### Colour
- Write markup in the dark vocabulary (`bg-slate-950`, `text-slate-300`, `border-slate-700`); the tokens flip in light mode.
- Ink on canvas with one orange. No second accent and no gradients. `slate-700` is the hairline for rules and panel borders.
- Solid coloured panels are for the things that should stop a visitor: the products (`panel` in `lib/site-config.ts`), the two-worlds band and the essay posters. White text on each has to pass 4.5:1. The four product panels are muted inks that match the illustrations (slate blue, bottle green, graphite, brick), about as dark and as strong as each other. Don't bring in a product's own brand colour; full-strength ones clash with the page.
- `brand` (orange) marks what you can act on, or the one thing being pointed at (the busiest day, the selected tool). Text on a filled brand surface is `on-brand`.
- `light band-hot` makes a solid orange block that looks the same in both themes. At most one per page, for the thing that must not be missed.
- Interactive articles are dark islands with their own palettes.

### Buttons and links
- `btn-primary`: the action that earns money or starts a conversation. At most one per section.
- `btn-solid`: bone with charcoal text, for the action on a coloured product panel.
- `btn-secondary`: everything else.
- `link-brand`: inline text links.

### Typography
- Headings: wide Mona Sans (`font-display`) at `font-extrabold` with tight tracking, sentence case.
- Interface and body: Mona Sans. Long-form articles use Source Serif 4 through `.prose`.
- Mona Sans draws tabular zeros with a slash, so use `tabular-nums` only for live readouts that would otherwise jitter.

### Pictures
Illustrations are one set in `public/art`: a crew of small robots building monumental things. Don't mix in another project's graphics; they clash with each other and with this. Screenshots belong only on the four product panels, where the panel's colour holds them.

- `works.webp` (2172x724) opens the homepage, and `assets/share-works.jpg` is the same picture at share-card width. `<id>.webp` (960x640) goes with each id in `ventures`, `industryEngines` and `siteGroups` in `lib/content.ts`; a test fails if one is missing.
- `public/products/<id>.webp` (1280x800) is a real screenshot of each entry in `products`. Crop it where no line of text is cut in half.
- The background is exactly `#0a0a0d`, the dark canvas, so in dark mode a picture has no edges. Put it on `bg-art` with rounded corners, which is what shows in light mode. Lift darker pixels to that colour before exporting.
- To make another one, give an image model an existing picture as the style reference and ask for: a wordless late-1930s American industrial stone lithograph; one monumental, simplified subject centred on about 70% of the width; broad planes, one soft airbrushed falloff, light from the upper left; charcoal `#1c1c22`, slate `#3d414c`, warm stone `#a79d8c` and a little bone `#f1e7d6`; two or three tiny matte robots with a single round orange lamp for a face, hard at work; one signal-orange `#ff7b3d` accent that carries the point; flat background; no people, lettering or scenery.
- Check the details an expert would. The first sheet music came back with four-line staves.
- Give every `Image` a size and real `sizes`. Only pictures visible on load are eager.

### Showing things
- Nothing starts collapsed: no accordions, "show more" or clamped text on a page. Menus, sheets and the phone table of contents are fine.
- No walls of text. A site or project gets one line; the longer description belongs on its own page.
- Commercially relevant work comes first in every list. `catalog` in `lib/content.ts` holds that order for projects.

### Custom classes
- `text-balance-pro` - Text balancing for headings
- `text-pretty-pro` - Text prettying for paragraphs

## Motion

Content is visible in the server HTML and does not wait for scroll-triggered animation. Animate only to explain a change of state, and respect `prefers-reduced-motion`.

## Analytics

- Add `data-cta="<name>"` to a link to record `cta_click` with its destination.
- `mailto:` links are recorded as `email_click` automatically.
- Call `trackEvent(name, params)` from `components/analytics.tsx` for anything else.

## Custom Hooks

- `hooks/use-intersection-observer.ts` - Detect element visibility. Starts `false`, so don't hide content behind it.
- `hooks/use-mobile-optimizations.ts` - iOS-specific fixes (double-tap zoom, orientation).
- `hooks/use-haptic-feedback.ts` - Vibration API for mobile interactions.

## Shared Modules

- `lib/content.ts` - Projects, writing, threads, consulting offerings and other copy. Large, so do not import it from a client component that loads on every page.
- `lib/site-config.ts` - Small module for the site chrome: contact details, navigation and products.
- `lib/utils.ts` - `cn()` for merging class names, date formatting.

## Adding an Essay

Every essay needs two things besides its text, and `tests/unit/content-validation.test.ts` fails without them:

- An entry in `articleOffers` (`lib/content.ts`): which product, or consulting, `components/article-offer.tsx` offers at the end.
- A share card in `lib/article-social-image.tsx`, with a picture of its own (see Share cards).

## Share cards

`renderShareCard` in `lib/article-social-image.tsx` draws the Open Graph and X card for every page: name and face, a headline, one line of about ten words, and a picture.

- Cards are rendered at build time, because X gives up on slow ones; do not add `runtime = "edge"`. They come out as JPEGs under 100KB, because some chat apps won't show a big PNG.
- The picture says what the page is about without the words, so an essay or tool gets its own. They are square JPEGs in `assets/share`, from the same set as `public/art`: use the recipe under Pictures, but square, with the subject filling most of the frame. Lift the background to `#0a0a0d`, trim, fit the subject in 566px and centre it on 630x630.
- X prints the page title over the bottom left corner. Keep words out of the lowest 80px.
- Look at a card at 500px wide before shipping it; that is how most people will see it.
- A card's address changes only when its own `opengraph-image.tsx` or `twitter-image.tsx` changes, and apps keep old pictures by address. After redrawing a card, touch those files too.

## Code Splitting

Search and the shortcuts dialog load on first use. Three.js loads only on the interactive articles.
