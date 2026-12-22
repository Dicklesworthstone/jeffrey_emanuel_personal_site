## Permanent CI/automation policy: DSR only

GitHub Actions must NEVER be used for ANY purpose in this project. Do not create, enable, dispatch, rerun, or rely on GitHub Actions workflows, whether they use GitHub-hosted runners or self-hosted runners registered with Actions. This is permanent policy, not a billing, quota, or outage workaround.

Use [DSR (Doodlestein Self-Releaser)](https://github.com/Dicklesworthstone/doodlestein_self_releaser) directly for CI, checks, builds, tests, releases, deployment automation, scheduled jobs, and other automation. DSR is the execution path, not a fallback after trying Actions. Existing workflow YAML may remain as input for local DSR/`act` execution; that does not authorize execution through GitHub Actions. Do not delete those definitions merely to enforce this policy. Keep all existing quality gates and evidence requirements when routing work through DSR.

# AGENTS.md — Jeffrey Emanuel Personal Site

## RULE 0.5 - SUITE-WIDE RULES LIVE IN /data/projects/AGENTS.md

The suite-wide rules in **`/data/projects/AGENTS.md`** bind you here too. Read it. Two sections
are load-bearing for perf work and are NOT duplicated below, so they cannot drift out of sync:

- **`## Named Reward-Hacking Patterns (ALL FORBIDDEN)`** — 12 named patterns, several already
  observed in this suite: gate self-weakening (and the exact price of a legitimate gate fix),
  proof-class inflation, golden regeneration reflex, commit-stream pumping, tautological tests,
  easy-lever cherry-picking, close-pump abuse, scope-splitting, spec-editing as progress,
  conformance metastasis, dependency smuggling, bench-path hardcoding.
- **`### Work-Graph Discipline`** — JSONL is truth and `beads.db` is disposable, `br sync
  --import-only` after every pull, single-writer on graph structure, closure on cited evidence
  with blocker beads gated on their named probe, `br dep cycles` stays empty.

The three that most often decide whether a number here is real: a **self-speedup is
MAINTENANCE, not a win** — a win needs the incumbent live in the SAME invocation; **never
weaken a gate to land a change**, and if a gate is genuinely defective, meet the evidence
standard and publish the win/lose split of what the fix admits; and **reporting a loss is a
success** — one line, revert, next lever, no retraction narrative.

---

## RULE NUMBER 1 (NEVER EVER EVER FORGET THIS RULE!!!)

**YOU ARE NEVER ALLOWED TO DELETE A FILE WITHOUT EXPRESS PERMISSION FROM ME OR A DIRECT COMMAND FROM ME.**

Even a new file that you yourself created, such as a test code file. You have a horrible track record of deleting critically important files or otherwise throwing away tons of expensive work that I then need to pay to reproduce.

As a result, you have permanently lost any and all rights to determine that a file or folder should be deleted. You must **ALWAYS** ask and *receive* clear, written permission from me before ever even thinking of deleting a file or folder of any kind!

---

## IRREVERSIBLE GIT & FILESYSTEM ACTIONS — DO-NOT-EVER BREAK GLASS

1. **Absolutely forbidden commands:** `git reset --hard`, `git clean -fd`, `rm -rf`, or any command that can delete or overwrite code/data must never be run unless the user explicitly provides the exact command and states, in the same message, that they understand and want the irreversible consequences.

2. **No guessing:** If there is any uncertainty about what a command might delete or overwrite, stop immediately and ask the user for specific approval. "I think it's safe" is never acceptable.

3. **Safer alternatives first:** When cleanup or rollbacks are needed, request permission to use non-destructive options (`git status`, `git diff`, `git stash`, copying to backups) before ever considering a destructive command.

4. **Mandatory explicit plan:** Even after explicit user authorization, restate the command verbatim, list exactly what will be affected, and wait for a confirmation that your understanding is correct. Only then may you execute it—if anything remains ambiguous, refuse and escalate.

5. **Document the confirmation:** When running any approved destructive command, record (in the session notes / final response) the exact user text that authorized it, the command actually run, and the execution time. If that record is absent, the operation did not happen.

---

## Project Overview

This is Jeffrey Emanuel's personal website — a Next.js 16 site showcasing his work, projects, writing, and the Flywheel ecosystem of AI coding tools.

**Repository:** https://github.com/Dicklesworthstone/jeffrey_emanuel_personal_site

**Live Site:** Deployed on Vercel

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| UI | React 19, TypeScript (strict mode) |
| Styling | Tailwind CSS 4 |
| Animations | framer-motion, GSAP |
| 3D Graphics | Three.js, @react-three/fiber, @react-three/drei |
| Icons | lucide-react |
| Search | Fuse.js (client-side fuzzy search) |
| Markdown | gray-matter, react-markdown, rehype, remark |
| Math | KaTeX for LaTeX rendering |
| Testing | Playwright (E2E) |
| Package Manager | **bun** (NEVER npm, yarn, or pnpm) |
| Deployment | Vercel |

---

## Package Manager — BUN ONLY

We **only** use `bun` in this project. NEVER use `npm`, `yarn`, or `pnpm`.

```bash
# Install dependencies
bun install

# Run dev server
bun dev

# Build for production
bun run build

# Run linting
bun lint

# Run type checking
bun tsc --noEmit
```

Dependencies are managed **exclusively** via `package.json` + `bun.lock`. Do **not** introduce `package-lock.json`, `yarn.lock`, or any other lockfiles.

---

## Code Editing Discipline

**NEVER** run a script that processes/changes code files in this repo. No "code mods" you just invented, no giant regex-based `sed` one-liners, no auto-refactor scripts that touch large parts of the tree.

That sort of brittle, regex-based stuff is always a huge disaster and creates far more problems than it ever solves.

* If many changes are needed but they're **mechanical**, use several subagents in parallel to make the edits, but still apply them **manually** and review diffs.
* If changes are **subtle or complex**, you must methodically do them yourself, carefully, file by file.

---

## Backwards Compatibility & File Sprawl

We do **not** care about backwards compatibility — we want the cleanest possible architecture with **zero tech debt**:

* Do **not** create "compatibility shims".
* Do **not** keep old APIs around just in case. Migrate callers and delete the old API (subject to the no-deletion rule for files; code removal inside a file is fine).

**AVOID** uncontrolled proliferation of code files:

* If you want to change something or add a feature, you MUST revise the **existing** code file in place.
* You may NEVER create files like `componentV2.tsx`, `componentImproved.tsx`, `componentNew.tsx`, etc.
* New code files are reserved for **genuinely new domains** that make no sense to fold into any existing module.
* The bar for adding a new file should be **incredibly high**.

---

## Project Structure

```
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Homepage
│   ├── about/             # About page
│   ├── projects/          # Projects showcase
│   ├── writing/           # Blog/essays (markdown-driven)
│   ├── consulting/        # Consulting services
│   ├── media/             # Press & media appearances
│   └── contact/           # Contact page
├── components/            # React components
│   ├── hero.tsx          # Homepage hero
│   ├── flywheel-*.tsx    # Flywheel ecosystem visualization
│   ├── command-palette.tsx # Cmd+K search interface
│   ├── site-header.tsx   # Navigation header
│   └── ...
├── lib/                   # Utilities and data
│   ├── content.ts        # Site content (projects, threads, etc.)
│   ├── constants.ts      # Site configuration
│   ├── utils.ts          # Helper functions
│   └── mdx.ts            # Markdown processing
├── content/              # Markdown content files
│   └── writing/          # Blog posts in markdown
├── public/               # Static assets
│   └── images/           # Images, favicons
├── hooks/                # Custom React hooks
└── .beads/               # Issue tracking (br)
```

---

## Key Components & Patterns

### Three.js 3D Figures

The interactive articles use Three.js + React Three Fiber (the homepage no longer does). Key considerations:

* **Performance:** Scenes must respect `prefers-reduced-motion`. Mobile devices get reduced quality.
* **Error Boundaries:** 3D scenes have error boundaries to prevent crashes from breaking the page.
* **Lazy Loading:** Heavy 3D components are dynamically imported.

### Visual System

`docs/component-architecture.md` has the layout, type, colour, button and analytics conventions. In short: the homepage shows the full range of the work, never one niche; commercially relevant work comes first; nothing starts collapsed and no section is a wall of text; ink on near-black or near-white with a single orange `brand`, and solid coloured panels for the products; heavy Mona Sans headings; one illustrated set of pictures in `public/art`; and one filled `btn-primary` per section for the action that earns money.

### Content Management

All site content lives in `lib/content.ts`:

* **Projects:** Array of project objects with title, description, tags, links
* **Live sites:** `ventures`, `industryEngines` and `siteGroups`, one line each, shown on the homepage
* **Threads:** X/Twitter posts listed on `/writing`
* **Timeline:** Career/experience timeline
* **Site Config:** Metadata, social links, etc.

When adding content, edit `lib/content.ts` directly — do NOT create separate data files.

### Markdown Processing

Blog posts in `/content/writing/` use frontmatter + markdown:

```markdown
---
title: "Post Title"
date: "2025-01-15"
description: "Brief description"
tags: ["ai", "coding"]
---

Post content with **markdown** support...
```

The `lib/mdx.ts` module handles parsing with gray-matter, rehype, and remark plugins.

### Command Palette (Search)

The site has a Cmd+K command palette using Fuse.js for fuzzy search:

* Searches across projects, writing, and navigation
* Implemented in `components/command-palette.tsx`
* Uses keyboard shortcuts and focus management

### Light / Dark Theme

The site is **dark by default for everyone**; light mode is opt-in via the header toggle (or `T`), stored in `localStorage["theme"]`. The OS `prefers-color-scheme` is deliberately ignored. Read the token table at the top of `app/globals.css` before touching colours.

* The inline script in `app/layout.tsx` stamps `dark`/`light` on `<html>` before first paint; `components/theme-provider.tsx` owns the state and must stay in lockstep with it.
* `dark:` and `light:` are **class-bound** custom variants (never the media query). `tests/unit/theme-css-binding.test.ts` compiles the real stylesheet and fails if that binding regresses.
* The slate ramp, `white` and `black` are remapped to role tokens that flip per theme (`@theme inline`). **Write markup in the dark vocabulary** (`bg-slate-900`, `text-white`, `border-white/10`, `bg-black/20`) and let the tokens flip. Do not write `dark:`/light-mode class pairs, and never `light:bg-white` or `light:text-black` — `white` is *ink* and `black` is *paper* in light mode.
* Accent colours (sky, violet, amber, ...) do not flip; use `light:` only for accent tweaks.
* Anything composed against a hardcoded near-black (the interactive article components with `background: "#020204"`) gets `className="dark ..."` on its root so it stays a dark island in light mode.
* Verify visually in both themes; `tests/e2e/theme-toggle.spec.ts` covers the contract.

---

## Static Analysis & Type Safety

**CRITICAL:** After any substantive changes to TypeScript/React code, verify no lint or type errors:

```bash
# Type-check (no emit)
bun tsc --noEmit

# Lint
bun lint
```

If there are errors:
* Read enough context around each one to understand the *real* problem.
* Fix issues at the root cause rather than just silencing rules.
* Re-run until clean.

---

## Testing

We use **Vitest** for unit tests (`bun run test`) and **Playwright** for end-to-end tests in `tests/e2e/`:

```bash
# Install Playwright browsers (one-time)
bunx playwright install

# The pre-push gate: builds the site, then runs desktop Chrome against `next start`
# (~5 min). Port 3000 must be free; it never reuses a running server.
bun run test:e2e:gate

# Iterating on a spec: same suite against the webpack dev server (reuses one on :3000)
bunx playwright test --project=chromium tests/e2e/tldr.spec.ts

# Opt-in, after a deploy: check jeffreyemanuel.com itself
bunx playwright test --project=production
```

`bun run test` (Vitest) does not run `tests/e2e/`. Nothing ran the Playwright suite before
Dec 2, 2026, and it had sat at 34-39 failures for months: specs still expected a
`tablist` the projects page dropped, labels a button no longer had, and typed into inputs
before React hydrated. Run the gate before pushing so it cannot rot again.

Tests should:
* Cover critical user flows (navigation, search, 3D scene loading)
* Use realistic scenarios, not mocked data
* Verify the site works across viewport sizes
* Wait for hydration before typing or pressing shortcuts. The header theme toggle reads
  "Switch color theme" in server HTML and "Switch to dark/light mode" once React has run;
  `waitForHydration` in `tests/e2e/support/page-ready.ts` waits for that.

---

## Deployment (Vercel)

The site deploys automatically to Vercel on push to `main`.

**Before pushing:**
1. Ensure `bun run build` succeeds locally
2. Check for TypeScript errors with `bun tsc --noEmit`
3. Run the unit tests: `bun run test`
4. Run the end-to-end gate: `bun run test:e2e:gate` (it must pass; fix or report any failure)

**Vercel Configuration:**
* Framework: Next.js
* Build Command: `bun run build`
* Install Command: `bun install`
* Output Directory: `.next`

---

## Issue Tracking with br (beads_rust)

**IMPORTANT**: This project uses **br (beads_rust)** for ALL issue tracking. Do NOT use markdown TODOs, task lists, or other tracking methods.

**Note:** `br` is non-invasive and never executes git commands. After syncing, you must manually commit the `.beads/` directory.

**CRITICAL GIT RULE**: The `.beads/` directory contains issue tracking state and **MUST ALWAYS BE COMMITTED** with code changes. When committing code changes, you MUST also commit the corresponding `.beads/` files in the same commit to keep issue state synchronized with code state.

**NEVER FORGET THIS**: The ONLY allowed way to interact with beads is via the `br` command. DO NOT TRY TO DIRECTLY READ, CREATE, OR MODIFY BEADS BY MODIFYING JSON OR JSONL FILES. ONLY VIA `br`!

### Why br?

* Dependency-aware: Track blockers and relationships between issues.
* Git-friendly: Exports to JSONL for version control.
* Agent-optimized: JSON output, ready work detection, discovered-from links.
* Prevents duplicate tracking systems and confusion.

### Quick Start

```bash
# Check for ready work
br ready --json

# Create new issues
br create "Issue title" -t bug|feature|task -p 0-4 --json
br create "Issue title" -p 1 --deps discovered-from:br-123 --json

# Claim and update
br update br-42 --status in_progress --json
br update br-42 --priority 1 --json

# Complete work
br close br-42 --reason "Completed" --json

# View statistics
br stats
```

### Issue Types

* `bug` - Something broken
* `feature` - New functionality
* `task` - Work item (tests, docs, refactoring)
* `epic` - Large feature with subtasks
* `chore` - Maintenance (dependencies, tooling)

### Priorities

* `0` - Critical (security, broken builds)
* `1` - High (major features, important bugs)
* `2` - Medium (default, nice-to-have)
* `3` - Low (polish, optimization)
* `4` - Backlog (future ideas)

### Workflow for AI Agents

1. **Check ready work**: `br ready` shows unblocked issues.
2. **Claim your task**: `br update <id> --status in_progress`.
3. **Work on it**: Implement, test, document.
4. **Discover new work?** Create linked issue:
   * `br create "Found bug" -p 1 --deps discovered-from:<parent-id>`.
5. **Complete**: `br close <id> --reason "Done"`.
6. **Sync**: `br sync --flush-only` then manually `git add .beads/ && git commit`.

### Important Rules

* Use br for ALL task tracking
* Always use `--json` flag for programmatic use
* Link discovered work with `discovered-from` dependencies
* Check `br ready` before asking "what should I work on?"
* Do NOT create markdown TODO lists
* Do NOT use external issue trackers
* Do NOT duplicate tracking systems

---

## Using bv as an AI sidecar

`bv` is a fast terminal UI for Beads projects. For agents, it's a graph sidecar that provides dependency-aware outputs.

**IMPORTANT: As an agent, you must ONLY use bv with the robot flags, otherwise you'll get stuck in the interactive TUI!**

```bash
bv --robot-help          # Shows all AI-facing commands
bv --robot-insights      # JSON graph metrics (PageRank, critical path, cycles)
bv --robot-plan          # JSON execution plan with parallel tracks
bv --robot-priority      # JSON priority recommendations with reasoning
bv --robot-recipes       # List recipes (actionable, blocked, etc.)
```

---

## ast-grep vs ripgrep

**Use `ast-grep` when structure matters.** It parses code and matches AST nodes, so results ignore comments/strings, understand syntax, and can safely rewrite code.

**Use `ripgrep` when text is enough.** It's the fastest way to grep literals/regex across files.

**Rule of thumb:**
* Need correctness or you'll **apply changes** → start with `ast-grep`
* Need raw speed or just **hunting text** → start with `rg`

```bash
# Find structured code (ignores comments/strings)
ast-grep run -l TypeScript -p 'import $X from "$P"'

# Codemod
ast-grep run -l JavaScript -p 'var $A = $B' -r 'let $A = $B' -U

# Quick textual hunt
rg -n 'console\.log\(' -t ts
```

---

## UBS Quick Reference

UBS (Ultimate Bug Scanner) flags likely bugs before they become problems.

**Golden Rule:** `ubs <changed-files>` before every commit. Exit 0 = safe. Exit >0 = fix & re-run.

```bash
ubs file.ts file2.ts                    # Specific files (< 1s)
ubs $(git diff --name-only --cached)    # Staged files
ubs --only=ts,tsx components/           # Language filter
ubs .                                   # Whole project
```

**Output Format:**
```text
⚠️  Category (N errors)
    file.ts:42:5 – Issue description
    💡 Suggested fix
Exit code: 1
```

**Fix Workflow:**
1. Read finding → category + fix suggestion
2. Navigate `file:line:col` → view context
3. Verify real issue (not false positive)
4. Fix root cause (not symptom)
5. Re-run `ubs <file>` → exit 0
6. Commit

---

## cass — Search Agent History

`cass` indexes conversations from Claude Code, Codex, Cursor, and more into a searchable index. Before solving a problem from scratch, check if any agent already solved something similar.

**NEVER run bare `cass` — it launches an interactive TUI. Always use `--robot` or `--json`.**

```bash
# Check index health
cass health

# Search across all agent histories
cass search "Three.js performance" --robot --limit 5

# View a specific result
cass view /path/to/session.jsonl -n 42 --json

# Feature discovery
cass capabilities --json
```

---

## Common Tasks

### Adding a New Project

Edit `lib/content.ts` and add to the `projects` array:

```typescript
{
  title: "Project Name",
  description: "Brief description",
  href: "https://github.com/...",
  tags: ["typescript", "ai"],
  kind: "oss", // or "product", "research", "flywheel"
  stars: 123,  // optional GitHub stars
}
```

### Adding a Blog Post

1. Create `content/writing/post-slug.md` with frontmatter
2. The post will automatically appear in the writing section

### Updating the Flywheel Visualization

The flywheel tools are defined in `lib/content.ts` under `flywheelTools`. Edit there to add/modify tools.

### Adding a New Page

1. Create `app/new-page/page.tsx`
2. Add navigation link in `components/site-header.tsx`
3. Add to search index in `components/command-palette.tsx`

---

## Performance Considerations

### Core Web Vitals

* **LCP:** Hero image should have `priority` prop, use blur placeholder
* **CLS:** All images need explicit width/height
* **INP:** Avoid blocking the main thread, especially in 3D scene

### Three.js Optimization

* Reduce geometry complexity on mobile
* Cap device pixel ratio at 2
* Respect `prefers-reduced-motion`
* Use `useFrame` carefully — avoid expensive computations every frame

### Bundle Size

* Use dynamic imports for heavy components (Three.js, syntax highlighter)
* Analyze with `ANALYZE=true bun run build` (if configured)
* Watch for large dependencies being imported unnecessarily

---

## Accessibility

* All interactive elements need visible focus states
* Skip link at top of page for keyboard navigation
* Images need meaningful alt text (or `alt=""` for decorative)
* Respect `prefers-reduced-motion` for all animations
* Maintain proper heading hierarchy (h1 > h2 > h3)

---

## Git Workflow

1. Make changes
2. Run `bun tsc --noEmit` and `bun lint`
3. Run `ubs` on changed files
4. Update beads: `br close <id>` for completed work
5. Run `br sync --flush-only` to export beads to JSONL
6. Commit code AND `.beads/` changes together: `git add . && git commit`
7. Push to trigger Vercel deployment

---

## Environment Variables

This project has minimal env vars, all optional and all described in `.env.example`. Local values go in `.env.local` (never committed).

The site is mostly static. `RESEND_API_KEY` and `INQUIRY_FROM_EMAIL` let the consulting form send email (`app/api/consulting/route.ts`); without them it falls back to the visitor's mail app.

---

## Important Files

| File | Purpose |
|------|---------|
| `lib/content.ts` | All site content (projects, timeline, threads) |
| `lib/constants.ts` | Site configuration and metadata |
| `components/hero.tsx` | Homepage hero |
| `components/command-palette.tsx` | Cmd+K search interface |
| `app/layout.tsx` | Root layout with metadata |
| `tailwind.config.ts` | Tailwind configuration |
| `next.config.mjs` | Next.js configuration |

For any web requests you must make with curl or otherwise, identify yourself honestly: use a User-Agent that names this project, e.g. "jeffrey_emanuel_personal_site-agent (+https://github.com/Dicklesworthstone/jeffrey_emanuel_personal_site)". Never borrow another product's or company's crawler or client User-Agent, and never spoof a client to get past a block.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
