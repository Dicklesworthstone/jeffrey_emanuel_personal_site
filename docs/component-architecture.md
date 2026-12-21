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
| `consulting-intake-form.tsx` | Consulting inquiry form (hands off to the visitor's email app) |
| `contribution-chart.tsx` | Homepage chart of weekly GitHub contributions |
| `analytics.tsx` | Google Analytics, `trackEvent`, and link click tracking |
| `command-palette.tsx` | Cmd+K search |
| `tldr-tool-grid.tsx`, `tldr-tool-card.tsx` | Searchable tool list on `/tldr` |
| `flywheel-visualization.tsx` | Interactive diagram on `/projects` |
| `bottom-sheet.tsx` | Mobile sheet used by diagrams and article tooltips |
| `app/projects/page.tsx`, `app/tldr/page.tsx` | Filtering and search state |

### Server Components

| Component | Purpose |
|-----------|---------|
| `section-shell.tsx` | Page section: heading, intro and spacing |
| `hero.tsx` | Homepage hero |
| `stats-grid.tsx` | Headline numbers |
| `project-card.tsx`, `writing-card.tsx`, `thread-card.tsx` | Ruled list entries |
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
- `slate-700` is the hairline used for every rule and panel border.
- `brand` is the only accent in site chrome. Text on a filled brand button is `on-brand`.
- Interactive articles are dark islands with their own palettes.

### Buttons and links
- `btn-primary`: the action that earns money or starts a conversation. At most one per section.
- `btn-secondary`: everything else.
- `link-brand`: inline text links.

### Typography
- Headings: Source Serif 4 (`font-display`), sentence case.
- Interface and body: Libre Franklin. Long-form articles use the serif through `.prose`.
- Numbers that line up in columns use `tabular-nums`.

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

- `hooks/use-intersection-observer.ts` - Detect element visibility. Starts with `isIntersecting=true` to prevent an SSR flash.
- `hooks/use-mobile-optimizations.ts` - iOS-specific fixes (double-tap zoom, orientation).
- `hooks/use-haptic-feedback.ts` - Vibration API for mobile interactions.

## Shared Modules

- `lib/content.ts` - Projects, writing, threads, consulting offerings and other copy. Large, so do not import it from a client component that loads on every page.
- `lib/site-config.ts` - Small module for the site chrome: contact details, navigation and products.
- `lib/utils.ts` - `cn()` for merging class names, date formatting.

## Code Splitting

Search and the shortcuts dialog load on first use. Three.js loads only on the interactive articles.
