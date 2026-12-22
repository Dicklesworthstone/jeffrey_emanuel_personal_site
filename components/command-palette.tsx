"use client";

import { useState, useEffect, useRef, useMemo, useCallback, useDeferredValue } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Search,
  Home,
  User,
  Briefcase,
  FolderGit2,
  Globe,
  PenSquare,
  Video,
  Mail,
  ExternalLink,
  Github,
  Twitter,
  Linkedin,
  ArrowRight,
  FileText,
  X,
  Zap,
  TrendingDown,
  Sun,
  Moon,
  Keyboard,
} from "lucide-react";
import Fuse from "fuse.js";
import { catalog, liveSites, navItems, products, writingHighlights, siteConfig } from "@/lib/content";
import { cn } from "@/lib/utils";
import { useBodyScrollLock } from "@/hooks/use-body-scroll-lock";
import { useTheme } from "@/components/theme-provider";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  /** Opens the keyboard-shortcuts help; keeps it reachable when single-key shortcuts are off. */
  onOpenHelp?: () => void;
}

type CommandCategory = "pages" | "sites" | "projects" | "writing" | "social" | "actions" | "search_results";

interface Command {
  id: string;
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  category: CommandCategory;
  action: () => void;
  keywords?: string[];
  /** Opens another site in a new tab, and says so with its icon. */
  external?: boolean;
}

interface SearchIndexItem {
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  tags: string[];
  content: string;
}

const toCommandId = (prefix: string, value: string) => {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${prefix}-${slug || "item"}`;
};

const pageIcons: Record<string, React.ReactNode> = {
  "/": <Home className="h-4 w-4" />,
  "/about": <User className="h-4 w-4" />,
  "/consulting": <Briefcase className="h-4 w-4" />,
  "/projects": <FolderGit2 className="h-4 w-4" />,
  "/tldr": <Zap className="h-4 w-4" />,
  "/writing": <PenSquare className="h-4 w-4" />,
  "/media": <Video className="h-4 w-4" />,
  "/contact": <Mail className="h-4 w-4" />,
  "/nvidia-story": <TrendingDown className="h-4 w-4" />,
};

const categoryLabels: Record<CommandCategory, string> = {
  pages: "Pages",
  sites: "Products and sites",
  projects: "Projects",
  writing: "Writing",
  social: "Social",
  actions: "Actions",
  search_results: "Content Search",
};

/**
 * Command palette for quick navigation and search.
 * Supports fuzzy search across pages, products and sites, projects, writing, and actions.
 */
export default function CommandPalette({ isOpen, onClose, onOpenHelp }: CommandPaletteProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const paletteRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const prefersReducedMotion = useReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [searchIndex, setSearchIndex] = useState<SearchIndexItem[]>([]);
  const [fuse, setFuse] = useState<Fuse<SearchIndexItem> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const hasPrefetchedRef = useRef(false);
  const hasFetchedThisOpenCycleRef = useRef(false);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  const openExternal = useCallback((url: string) => {
    const newWindow = window.open(url, "_blank", "noopener");
    if (newWindow) {
      newWindow.opener = null;
    }
  }, []);

  const loadSearchIndex = useCallback((options?: { bypassErrorGate?: boolean }) => {
    if (searchIndex.length > 0 || isLoading) return;
    if (hasError && !options?.bypassErrorGate) return;
    setIsLoading(true);
    fetch("/api/search")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch search index");
        return res.json();
      })
      .then((data) => {
        setSearchIndex(data);
        setHasError(false);
        const fuseInstance = new Fuse<SearchIndexItem>(data, {
          keys: [
            { name: "title", weight: 0.7 },
            { name: "tags", weight: 0.5 },
            { name: "category", weight: 0.4 },
            { name: "excerpt", weight: 0.3 },
            { name: "content", weight: 0.1 },
          ],
          // By default Fuse only matches near the start of a field, which hid
          // every word past the first line of an essay. Looking everywhere
          // needs a stricter match, or each query fits most essays.
          ignoreLocation: true,
          threshold: 0.2,
        });
        setFuse(fuseInstance);
      })
      .catch((err) => {
        console.error("Failed to load search index", err);
        setHasError(true);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [searchIndex.length, isLoading, hasError]);

  // Fetch search index once per open cycle, even after a prior error.
  useEffect(() => {
    if (!isOpen) {
      hasFetchedThisOpenCycleRef.current = false;
      return;
    }

    if (hasFetchedThisOpenCycleRef.current) return;
    hasFetchedThisOpenCycleRef.current = true;
    loadSearchIndex({ bypassErrorGate: true });
  }, [isOpen, loadSearchIndex]);

  // Prefetch search index when the browser is idle
  useEffect(() => {
    if (hasPrefetchedRef.current) return;
    if (searchIndex.length > 0 || isLoading || hasError) return;
    if (typeof window === "undefined") return;

    hasPrefetchedRef.current = true;

    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => loadSearchIndex(), { timeout: 1500 });
      return () => window.cancelIdleCallback?.(id);
    }

    // Fallback for browsers without requestIdleCallback
    const timeoutId = setTimeout(() => loadSearchIndex(), 1500);
    return () => clearTimeout(timeoutId);
  }, [searchIndex.length, isLoading, hasError, loadSearchIndex]);

  // Build static commands list
  const staticCommands = useMemo<Command[]>(() => {
    const cmds: Command[] = [];

    // Navigation pages
    navItems.forEach((item) => {
      const extraKeywords =
        item.href === "/tldr"
          ? ["flywheel", "tools", "agentic", "agents", "ecosystem"]
          : [];
      cmds.push({
        id: toCommandId("page", item.href),
        title: item.label,
        subtitle: `Go to ${item.label}`,
        icon: pageIcons[item.href] || <ArrowRight className="h-4 w-4" />,
        category: "pages",
        action: () => {
          router.push(item.href);
          onClose();
        },
        keywords: [item.label.toLowerCase(), ...extraKeywords],
      });
    });

    // Dedicated showcase page: The $600B Drop (Nvidia story)
    cmds.push({
      id: "page-nvidia-story",
      title: "The $600B Drop (Nvidia Story)",
      subtitle: "The story behind the viral Nvidia short analysis",
      icon: pageIcons["/nvidia-story"] || <TrendingDown className="h-4 w-4" />,
      category: "pages",
      action: () => {
        router.push("/nvidia-story");
        onClose();
      },
      keywords: ["nvidia", "nvda", "short", "600b", "drop", "deepseek", "markets"],
    });

    // Theme Toggle Action
    cmds.push({
      id: "action-toggle-theme",
      title: theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
      subtitle: `Currently in ${theme} mode (Shortcut: T)`,
      icon: theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />,
      category: "actions",
      action: () => {
        toggleTheme();
        onClose();
      },
      keywords: ["theme", "light", "dark", "mode", "color", "appearance", "toggle theme", "switch theme"],
    });

    if (onOpenHelp) {
      cmds.push({
        id: "action-keyboard-shortcuts",
        title: "Keyboard Shortcuts",
        subtitle: "See every shortcut, or turn single-key shortcuts off",
        icon: <Keyboard className="h-4 w-4 text-slate-300" />,
        category: "actions",
        action: () => {
          onClose();
          onOpenHelp();
        },
        keywords: ["keyboard", "shortcuts", "hotkeys", "keys", "help", "accessibility"],
      });
    }

    // Products and live sites, commercial ones first (the order the homepage uses)
    const sites = [
      ...products.map(({ id, name, headline, domain, href }) => ({ id, title: name, tagline: headline, domain, url: href })),
      ...liveSites.map((site) => ({ ...site, domain: new URL(site.url).hostname })),
    ];
    const siteUrls = new Set(sites.map((site) => site.url));
    sites.forEach((site) => {
      cmds.push({
        id: `site-${site.id}`,
        title: site.title,
        subtitle: site.tagline,
        icon: <Globe className="h-4 w-4" />,
        category: "sites",
        action: () => {
          openExternal(site.url);
          onClose();
        },
        external: true,
        keywords: [site.domain],
      });
    });

    // Projects, minus the few whose link is one of the sites above
    catalog.forEach((project) => {
      if (siteUrls.has(project.href)) return;
      const external = project.href.startsWith("http");
      cmds.push({
        id: toCommandId("project", project.name),
        title: project.name,
        subtitle: project.short,
        icon: <FolderGit2 className="h-4 w-4" />,
        category: "projects",
        action: () => {
          if (external) {
            openExternal(project.href);
          } else {
            router.push(project.href);
          }
          onClose();
        },
        external,
        keywords: [
          project.name.toLowerCase(),
          ...project.tags.map((t) => t.toLowerCase()),
        ],
      });
    });

    // Featured Writing (Keep these as they are high priority)
    for (const item of writingHighlights) {
      if (item.draft) continue;
      const external = item.href.startsWith("http");
      cmds.push({
        id: toCommandId("writing", item.title),
        title: item.title,
        subtitle: item.category,
        icon: <PenSquare className="h-4 w-4" />,
        category: "writing",
        action: () => {
          if (external) {
            openExternal(item.href);
          } else {
            router.push(item.href);
          }
          onClose();
        },
        external,
        keywords: [item.title.toLowerCase(), item.category.toLowerCase()],
      });
    }

    // Social links
    cmds.push({
      id: "social-github",
      title: "GitHub",
      subtitle: "View GitHub profile",
      icon: <Github className="h-4 w-4" />,
      category: "social",
      action: () => {
        openExternal(siteConfig.social.github);
        onClose();
      },
      external: true,
      keywords: ["github", "code", "repos"],
    });
    cmds.push({
      id: "social-twitter",
      title: "X (Twitter)",
      subtitle: "Follow on X",
      icon: <Twitter className="h-4 w-4" />,
      category: "social",
      action: () => {
        openExternal(siteConfig.social.x);
        onClose();
      },
      external: true,
      keywords: ["twitter", "x", "social"],
    });
    cmds.push({
      id: "social-linkedin",
      title: "LinkedIn",
      subtitle: "Connect on LinkedIn",
      icon: <Linkedin className="h-4 w-4" />,
      category: "social",
      action: () => {
        openExternal(siteConfig.social.linkedin);
        onClose();
      },
      external: true,
      keywords: ["linkedin", "professional", "connect"],
    });

    return cmds;
  }, [router, onClose, onOpenHelp, openExternal, theme, toggleTheme]);

  // Phone keyboards add a space after every suggested word, so "quartertone "
  // has to find what "quartertone" finds.
  const searchTerm = deferredQuery.trim();

  // Combined results (Static + Fuse)
  const filteredCommands = useMemo(() => {
    if (!searchTerm) return staticCommands;

    const lowerQuery = searchTerm.toLowerCase();

    // 1. Filter static commands
    const staticMatches = staticCommands.filter((cmd) => {
      const titleMatch = cmd.title.toLowerCase().includes(lowerQuery);
      const subtitleMatch = cmd.subtitle?.toLowerCase().includes(lowerQuery);
      const keywordMatch = cmd.keywords?.some((k) => k.includes(lowerQuery));
      return titleMatch || subtitleMatch || keywordMatch;
    });

    // 2. Search dynamic index with Fuse
    const fuseMatches: Command[] = [];
    if (fuse) {
      const results = fuse.search(searchTerm, { limit: 5 });
      results.forEach((result) => {
        // Avoid duplicates if they are already in static list (by title)
        const isDuplicate = staticMatches.some(c => c.title === result.item.title);
        if (!isDuplicate) {
          const excerpt = result.item.excerpt || "";
          const truncatedExcerpt = excerpt.length > 60
            ? excerpt.slice(0, 60) + "..."
            : excerpt;
          fuseMatches.push({
            id: `search-result-${result.item.slug}`,
            title: result.item.title,
            subtitle: truncatedExcerpt || "Read more...",
            icon: <FileText className="h-4 w-4" />,
            category: "search_results",
            action: () => {
              router.push(`/writing/${result.item.slug}`);
              onClose();
            },
          });
        }
      });
    }

    return [...staticMatches, ...fuseMatches];
  }, [staticCommands, searchTerm, fuse, router, onClose]);

  // Group by category
  const groupedCommands = useMemo(() => {
    const groups: Partial<Record<CommandCategory, Command[]>> = {};
    filteredCommands.forEach((cmd) => {
      if (!groups[cmd.category]) {
        groups[cmd.category] = [];
      }
      groups[cmd.category]!.push(cmd);
    });
    return groups;
  }, [filteredCommands]);

  const [wasOpen, setWasOpen] = useState(isOpen);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
    }
  }

  const lastActiveElement = useRef<HTMLElement | null>(null);

  // Focus management
  useEffect(() => {
    if (isOpen) {
      // Save currently focused element
      lastActiveElement.current = document.activeElement as HTMLElement;

      const timeoutId = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timeoutId);
    }

    // Restore focus when closed
    if (lastActiveElement.current) {
      lastActiveElement.current.focus();
    }
    return undefined;
  }, [isOpen]);

  // Trap focus inside the palette while open
  useEffect(() => {
    if (!isOpen) return;

    // Owns Tab containment AND Escape dismissal for the open palette, so the
    // name is deliberately broader than the original `handleTab`.
    const handleWindowKeyDown = (e: KeyboardEvent) => {
      // Escape is handled here, at the window, not only on the dialog's own
      // onKeyDown: if focus ever sits outside the palette (the backdrop, or a
      // browser-focusable scroll container), an element-scoped handler never
      // sees the key and the modal becomes impossible to dismiss by keyboard.
      // (handleKeyDown below still has its own Escape case; closing twice is a
      // no-op, and keeping it means dismissal survives either path failing.)
      if (e.key === "Escape") {
        // Mid-composition Escape belongs to the IME — it cancels the candidate
        // window. Swallowing it here would close the whole palette out from
        // under someone typing Japanese/Chinese/Korean into the search box.
        if (e.isComposing) return;
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const container = paletteRef.current;
      if (!container) return;

      // Only select focusable elements that are NOT tabindex="-1"
      // This ensures we skip the list items which are managed via aria-activedescendant
      const focusable = container.querySelectorAll<HTMLElement>(
        'button:not([tabindex="-1"]), [href]:not([tabindex="-1"]), input:not([tabindex="-1"]), select:not([tabindex="-1"]), textarea:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;
      // Index within the tab ring, not just "is it the first/last element".
      // Focus can legitimately sit on something the ring doesn't list — the
      // results list is a scroll container, which Chromium makes focusable
      // without adding a tabindex attribute, so it never matched the selector
      // above. Wrapping only at `active === last` let Tab walk straight out of
      // the dialog from there; -1 now wraps too.
      const index = active ? Array.prototype.indexOf.call(focusable, active) : -1;

      if (e.shiftKey) {
        if (index <= 0) {
          e.preventDefault();
          last.focus();
        }
      } else if (index === -1 || index === focusable.length - 1) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleWindowKeyDown);
    return () => window.removeEventListener("keydown", handleWindowKeyDown);
  }, [isOpen]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // While an IME candidate window is open, Enter confirms the candidate and
      // the arrows move through candidates. Claiming those keys here would fire
      // a command or move the result selection out from under someone typing
      // Japanese/Chinese/Korean, so the composition owns them until it commits.
      if (e.nativeEvent.isComposing) return;
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((i) =>
            i < filteredCommands.length - 1 ? i + 1 : 0
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((i) =>
            i > 0 ? i - 1 : Math.max(0, filteredCommands.length - 1)
          );
          break;
        case "Enter":
          e.preventDefault();
          if (filteredCommands[selectedIndex]) {
            filteredCommands[selectedIndex].action();
          }
          break;
        case "Escape":
          e.preventDefault();
          onClose();
          break;
        default:
          break;
      }
    },
    [filteredCommands, selectedIndex, onClose]
  );

  // Scroll selected item into view
  useEffect(() => {
    const selectedEl = listRef.current?.querySelector(
      `[data-index="${selectedIndex}"]`
    );
    selectedEl?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  // Prevent body scroll when open
  useBodyScrollLock(isOpen);

  let globalIndex = 0;
  const activeId = filteredCommands[selectedIndex]?.id;

  const resultListMaxHeight = "min(60dvh, var(--mobile-viewport-height, 60vh))";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.15 }}
            className="fixed inset-0 z-[100] bg-[#000]/60"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Palette */}
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -20 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-[max(4.5rem,8dvh)] z-[101] mx-auto w-[calc(100%-2rem)] max-w-xl"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
          >
            <div
              ref={paletteRef}
              className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl"
            >
              {/* Search Input */}
              {/* The row, not the input, shows focus: a ring around the bare
                  input boxes the text in mid-row. */}
              <div className="flex items-center gap-3 border-b border-slate-700 px-4 py-3 has-[input:focus-visible]:border-brand has-[input:focus-visible]:shadow-[0_1px_0_0_var(--site-focus-ring)]">
                <Search className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Search products, projects, writing..."
                  className="min-w-0 flex-1 bg-transparent text-base text-white shadow-none! placeholder-slate-500 outline-none"
                  role="combobox"
                  aria-label="Search commands"
                  aria-expanded={filteredCommands.length > 0}
                  aria-autocomplete="list"
                  aria-activedescendant={activeId}
                  aria-controls="command-results"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                />
                <kbd className="hidden rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300 sm:inline-block">
                  ESC
                </kbd>
                {/* Touch devices have no Escape key: give them a real close control */}
                <button
                  type="button"
                  onClick={onClose}
                  className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white/10 hover:text-white sm:hidden"
                  aria-label="Close search"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Screen reader status announcements */}
              <div
                role="status"
                aria-live="polite"
                aria-atomic="true"
                className="sr-only"
              >
                {isLoading
                  ? "Loading search index..."
                  : searchTerm
                  ? filteredCommands.length === 0
                    ? `No results found for "${searchTerm}"`
                    : `${filteredCommands.length} results found`
                  : ""}
              </div>

              {/* Results */}
              <div
                ref={listRef}
                id="command-results"
                style={{ maxHeight: resultListMaxHeight }}
                className="overflow-y-auto p-2"
                role="listbox"
              >
                {filteredCommands.length === 0 ? (
                  <div className="px-4 py-8 text-center text-sm text-slate-500" aria-hidden="true">
                    No results found for &quot;{searchTerm}&quot;
                  </div>
                ) : (
                  Object.entries(groupedCommands).map(([category, cmds]) => (
                    <div
                      key={category}
                      className="mb-2"
                      role="group"
                      aria-label={categoryLabels[category as CommandCategory]}
                    >
                      <div className="px-3 py-2 text-sm font-medium text-slate-500" aria-hidden="true">
                        {categoryLabels[category as CommandCategory]}
                      </div>
                      {cmds?.map((cmd) => {
                        const index = globalIndex++;
                        const isSelected = index === selectedIndex;
                        return (
                          <button
                            key={cmd.id}
                            id={cmd.id}
                            tabIndex={-1}
                            data-index={index}
                            type="button"
                            onClick={cmd.action}
                            // Move, not enter: a list that opens under a resting
                            // pointer (or a tap) must not steal the first selection.
                            onPointerMove={(e) => {
                              if (e.pointerType === "mouse") setSelectedIndex(index);
                            }}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                              isSelected
                                ? "bg-slate-800 text-white"
                                : "text-slate-300 hover:bg-slate-800"
                            )}
                            role="option"
                            aria-selected={isSelected}
                          >
                            <span
                              className={cn(
                                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                                isSelected ? "text-brand" : "text-slate-400"
                              )}
                            >
                              {cmd.icon}
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="truncate font-medium">
                                {cmd.title}
                              </div>
                              {cmd.subtitle && (
                                <div className="truncate text-xs text-slate-500">
                                  {cmd.subtitle}
                                </div>
                              )}
                            </div>
                            {cmd.external ? (
                              <ExternalLink className={cn("h-4 w-4", isSelected ? "text-brand" : "text-slate-500")} />
                            ) : (
                              <ArrowRight
                                className={cn(
                                  "h-4 w-4 transition-transform",
                                  isSelected
                                    ? "translate-x-1 text-brand"
                                    : "text-slate-500"
                                )}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              <div className="hidden items-center justify-between border-t border-slate-700 px-4 py-2 text-xs text-slate-500 pointer-fine:flex">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <kbd className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-slate-300">
                      ↑↓
                    </kbd>
                    <span>Navigate</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-slate-300">
                      ↵
                    </kbd>
                    <span>Select</span>
                  </span>
                </div>
                <span className="flex items-center gap-1">
                  <kbd className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-slate-300">
                    ESC
                  </kbd>
                  <span>Close</span>
                </span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
