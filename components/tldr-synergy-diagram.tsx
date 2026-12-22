"use client";

import { useRef, useMemo, useState, useCallback, useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import { cn, spectrumHue } from "@/lib/utils";
import { formatStarCount } from "@/lib/format-stars";
import type { TldrFlywheelTool } from "@/lib/content";

const DIAGRAM_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const DIAGRAM_HIGHLIGHT_ATTR = "data-diagram-highlighted";
// Same radius as the tool card it lands on.
const HIGHLIGHT_CLASSES = ["ring-2", "ring-brand", "rounded-2xl"];

// =============================================================================
// TYPES
// =============================================================================

interface TldrSynergyDiagramProps {
  tools: TldrFlywheelTool[];
  className?: string;
}

interface NodePosition {
  x: number;
  y: number;
}

// SVG viewBox dimensions. Sized for phones: at a 390px viewport one unit is
// about 0.78px, so the 15-unit labels still render near 12px.
const VB_SIZE = 460;
const VB_CENTER = VB_SIZE / 2;
const VB_RADIUS = 190;
const HUB_RADIUS = 54;
const NODE_RADIUS = 30;

// Generate a curved path between two points through the center area
function getCurvedPath(from: NodePosition, to: NodePosition) {
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const pullFactor = 0.3;
  const controlX = (midX + (VB_CENTER - midX) * pullFactor).toFixed(2);
  const controlY = (midY + (VB_CENTER - midY) * pullFactor).toFixed(2);
  return `M ${from.x} ${from.y} Q ${controlX} ${controlY} ${to.x} ${to.y}`;
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function TldrSynergyDiagram({
  tools,
  className,
}: TldrSynergyDiagramProps) {
  const touchHoverResetRef = useRef<number | NodeJS.Timeout | null>(null);
  const scrollFixTimeoutRef = useRef<number | NodeJS.Timeout | null>(null);
  const highlightTimeoutRef = useRef<number | NodeJS.Timeout | null>(null);
  const cardHighlightRefs = useRef<HTMLElement[]>([]);
  const lastTouchActivationRef = useRef(0);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  // Starts false and syncs in an effect: reading matchMedia during the first
  // client render diverges from the SSR markup and triggers hydration errors.
  const [hasFinePointer, setHasFinePointer] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = prefersReducedMotion ?? false;
  const shouldAnimateDiagram = !reducedMotion && hasFinePointer;

  const clearTouchHoverState = useCallback(() => {
    setHoveredNode(null);
    touchHoverResetRef.current = null;
  }, []);

  const clearCardHighlight = useCallback(() => {
    cardHighlightRefs.current.forEach((el) => {
      el.classList.remove(...HIGHLIGHT_CLASSES);
      el.removeAttribute(DIAGRAM_HIGHLIGHT_ATTR);
    });
    cardHighlightRefs.current = [];

    if (highlightTimeoutRef.current) {
      window.clearTimeout(highlightTimeoutRef.current);
      highlightTimeoutRef.current = null;
    }
  }, []);

  const applyNodeHighlight = useCallback(
    (target: Element | null) => {
      if (!target || !(target instanceof HTMLElement)) {
        return;
      }

      clearCardHighlight();

      const highlightTargets: HTMLElement[] = [target];
      const cardContainer = target.closest('[id^="tool-card-"]');
      if (cardContainer instanceof HTMLElement && cardContainer !== target) {
        highlightTargets.push(cardContainer);
      }

      cardHighlightRefs.current = highlightTargets;

      highlightTargets.forEach((el) => {
        el.classList.add(...HIGHLIGHT_CLASSES);
        el.setAttribute(DIAGRAM_HIGHLIGHT_ATTR, "true");
      });

      highlightTimeoutRef.current = window.setTimeout(() => {
        clearCardHighlight();
      }, 1500);
    },
    [clearCardHighlight]
  );

  const handleNodeLeave = useCallback(() => {
    setHoveredNode(null);
  }, []);

  const applyNodeTouchState = useCallback(
    (toolId: string) => {
      if (!hasFinePointer) {
        setHoveredNode(toolId);
        if (touchHoverResetRef.current) {
          window.clearTimeout(touchHoverResetRef.current);
        }
        touchHoverResetRef.current = window.setTimeout(() => {
          clearTouchHoverState();
        }, 900);
      }
    },
    [clearTouchHoverState, hasFinePointer]
  );

  const handleTouchActivate = useCallback(
    (toolId: string) => {
      const now = Date.now();
      if (now - lastTouchActivationRef.current < 150) {
        return;
      }

      lastTouchActivationRef.current = now;
      applyNodeTouchState(toolId);
    },
    [applyNodeTouchState]
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mediaQuery = window.matchMedia(DIAGRAM_POINTER_QUERY);
    const handleMediaChange = () => {
      setHasFinePointer(mediaQuery.matches);
    };

    handleMediaChange();

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleMediaChange);
    } else {
      mediaQuery.addListener(handleMediaChange);
    }

    return () => {
      if (typeof mediaQuery.removeEventListener === "function") {
        mediaQuery.removeEventListener("change", handleMediaChange);
      } else {
        mediaQuery.removeListener(handleMediaChange);
      }
      if (touchHoverResetRef.current) {
        window.clearTimeout(touchHoverResetRef.current);
      }
      if (scrollFixTimeoutRef.current) {
        window.clearTimeout(scrollFixTimeoutRef.current);
      }
      clearCardHighlight();
      if (highlightTimeoutRef.current) {
        window.clearTimeout(highlightTimeoutRef.current);
      }
    };
  }, [clearCardHighlight]);

  // Filter to core tools only for the diagram
  const coreTools = useMemo(
    () => tools.filter((t) => t.category === "core"),
    [tools]
  );

  const hues = useMemo(
    () => Object.fromEntries(coreTools.map((tool, index) => [tool.id, spectrumHue(index, coreTools.length)])),
    [coreTools]
  );

  // Calculate node positions in a circle
  const nodePositions = useMemo(() => {
    const positions: Record<string, NodePosition> = {};
    coreTools.forEach((tool, index) => {
      const angle = (index / coreTools.length) * 2 * Math.PI - Math.PI / 2;
      // Rounded: raw trig floats can serialize differently server vs client,
      // causing hydration mismatches in SSR'd SVG attributes.
      positions[tool.id] = {
        x: Number((VB_CENTER + VB_RADIUS * Math.cos(angle)).toFixed(2)),
        y: Number((VB_CENTER + VB_RADIUS * Math.sin(angle)).toFixed(2)),
      };
    });
    return positions;
  }, [coreTools]);

  // One line per connected pair, whichever side declares the synergy
  const connections = useMemo(() => {
    const lines: Array<{
      from: string;
      to: string;
      fromPos: NodePosition;
      toPos: NodePosition;
    }> = [];

    coreTools.forEach((tool) => {
      tool.synergies.forEach((synergy) => {
        const targetTool = coreTools.find((t) => t.id === synergy.toolId);
        if (targetTool && nodePositions[tool.id] && nodePositions[synergy.toolId]) {
          const existingLine = lines.find(
            (l) =>
              (l.from === synergy.toolId && l.to === tool.id) ||
              (l.from === tool.id && l.to === synergy.toolId)
          );
          if (!existingLine) {
            lines.push({
              from: tool.id,
              to: synergy.toolId,
              fromPos: nodePositions[tool.id],
              toPos: nodePositions[synergy.toolId],
            });
          }
        }
      });
    });

    return lines;
  }, [coreTools, nodePositions]);

  // Compute connected nodes for hover highlighting
  const connectedToHovered = useMemo(() => {
    if (!hoveredNode) return new Set<string>();
    const connected = new Set<string>();

    const tool = coreTools.find((t) => t.id === hoveredNode);
    if (tool) {
      tool.synergies.forEach((s) => {
        if (coreTools.some((t) => t.id === s.toolId)) {
          connected.add(s.toolId);
        }
      });
    }

    coreTools.forEach((t) => {
      t.synergies.forEach((s) => {
        if (s.toolId === hoveredNode) {
          connected.add(t.id);
        }
      });
    });

    return connected;
  }, [hoveredNode, coreTools]);

  // Check if a connection is highlighted
  const isConnectionHighlighted = useCallback(
    (from: string, to: string) => {
      if (!hoveredNode) return false;
      return from === hoveredNode || to === hoveredNode;
    },
    [hoveredNode]
  );

  // Get node opacity based on hover state
  const getNodeOpacity = useCallback(
    (toolId: string) => {
      if (!hoveredNode) return 1;
      if (toolId === hoveredNode) return 1;
      if (connectedToHovered.has(toolId)) return 1;
      return 0.25;
    },
    [hoveredNode, connectedToHovered]
  );

  // Click handler: scroll to the tool card
  const handleNodeClick = useCallback((toolId: string) => {
    if (!hasFinePointer) {
      applyNodeTouchState(toolId);
    }

    const element = document.getElementById(`tool-card-${toolId}`);
    if (!element) {
      return;
    }

    const computeTarget = () =>
      Math.max(
        0,
        element.getBoundingClientRect().top +
          window.scrollY -
          Math.round(window.innerHeight * 0.35)
      );

    window.scrollTo({
      top: computeTarget(),
      behavior: shouldAnimateDiagram ? "smooth" : "auto",
    });

    // Re-check the landing position only once the scroll has actually ended
    // (layout can shift while a smooth scroll is in flight). A fixed 100ms
    // check used to fire mid-scroll and hard-cut the animation every click.
    if (scrollFixTimeoutRef.current) {
      window.clearTimeout(scrollFixTimeoutRef.current);
      scrollFixTimeoutRef.current = null;
    }
    const settle = () => {
      scrollFixTimeoutRef.current = null;
      const finalTarget = computeTarget();
      if (Math.abs(window.scrollY - finalTarget) > 2) {
        window.scrollTo({ top: finalTarget, behavior: "auto" });
      }
    };
    // Feature-detect without letting TS narrow `window` to `never` in the else branch
    const supportsScrollEnd = "onscrollend" in (window as object);
    if (!shouldAnimateDiagram) {
      settle();
    } else if (supportsScrollEnd) {
      let fallback = 0;
      const onScrollEnd = () => {
        window.clearTimeout(fallback);
        settle();
      };
      window.addEventListener("scrollend", onScrollEnd, { once: true });
      // scrollend never fires if the page was already at the target
      fallback = window.setTimeout(() => {
        window.removeEventListener("scrollend", onScrollEnd);
        settle();
      }, 1200);
      scrollFixTimeoutRef.current = fallback;
    } else {
      scrollFixTimeoutRef.current = window.setTimeout(settle, 600);
    }

    const targetCard = element.querySelector("[data-testid=\"tool-card\"]") ?? element;
    applyNodeHighlight(targetCard as Element);
  }, [applyNodeTouchState, hasFinePointer, shouldAnimateDiagram, applyNodeHighlight]);

  const handleNodeKeyDown = useCallback(
    (e: React.KeyboardEvent, toolId: string) => {
      if (
        e.key === "Enter" ||
        e.key === " " ||
        e.key === "Space" ||
        e.key === "Spacebar"
      ) {
        e.preventDefault();
        handleNodeClick(toolId);
      }
    },
    [handleNodeClick]
  );

  const totalStars = useMemo(
    () => coreTools.reduce((sum, t) => sum + (t.stars ?? 0), 0),
    [coreTools]
  );

  // Defensive: handle no core tools (guard placed after all hooks)
  if (coreTools.length === 0) {
    return (
      <div className={cn("border-t border-slate-700 py-6", className)}>
        <p className="text-slate-400">No tools to visualize</p>
      </div>
    );
  }

  const hoveredTool = coreTools.find((t) => t.id === hoveredNode);
  const connectedNames = coreTools
    .filter((t) => connectedToHovered.has(t.id))
    .map((t) => t.shortName)
    .join(", ");

  return (
    <div className={className}>
      <div className="mx-auto max-w-xl">
        <svg
          viewBox={`0 0 ${VB_SIZE} ${VB_SIZE}`}
          className="h-auto w-full"
          role="group"
          aria-label="Flywheel tool synergy diagram showing connections between core tools. Click a tool to scroll to its details."
          tabIndex={-1}
          focusable="false"
        >
          {/* The wheel's rim, behind the nodes */}
          <circle
            cx={VB_CENTER}
            cy={VB_CENTER}
            r={VB_RADIUS}
            fill="none"
            className="stroke-slate-700"
            strokeWidth="1"
          />

          {/* Connection lines */}
          <g className="connections" fill="none" strokeLinecap="round">
            {connections.map((conn) => {
              const highlighted = isConnectionHighlighted(conn.from, conn.to);
              return (
                <path
                  key={`${conn.from}-${conn.to}`}
                  d={getCurvedPath(conn.fromPos, conn.toPos)}
                  style={{ stroke: hues[highlighted && hoveredNode ? hoveredNode : conn.from] }}
                  strokeWidth={highlighted ? 2.5 : 1.5}
                  opacity={highlighted ? 1 : hoveredNode ? 0.15 : 0.6}
                />
              );
            })}
          </g>

          {/* Center hub */}
          <g>
            <circle
              cx={VB_CENTER}
              cy={VB_CENTER}
              r={HUB_RADIUS}
              className="fill-slate-950 stroke-slate-700"
              strokeWidth="1"
            />
            <text
              x={VB_CENTER}
              y={VB_CENTER + 1}
              textAnchor="middle"
              className="fill-slate-100 font-display text-[20px] font-extrabold tracking-[-0.03em]"
            >
              Flywheel
            </text>
            <text
              x={VB_CENTER}
              y={VB_CENTER + 18}
              textAnchor="middle"
              className="fill-slate-400 text-[13px]"
            >
              {coreTools.length} Core Tools
            </text>
          </g>

          {/* Tool nodes */}
          {coreTools.map((tool) => {
            const pos = nodePositions[tool.id];
            if (!pos) return null;
            const nodeOpacity = getNodeOpacity(tool.id);
            const isHovered = hoveredNode === tool.id;
            const isConnected = connectedToHovered.has(tool.id);

            return (
              <g
                key={tool.id}
                role="button"
                tabIndex={0}
                aria-label={`${tool.shortName} - click to scroll to details`}
                onPointerEnter={() => setHoveredNode(tool.id)}
                onPointerMove={() => setHoveredNode(tool.id)}
                onPointerLeave={handleNodeLeave}
                onMouseEnter={() => setHoveredNode(tool.id)}
                onMouseMove={() => setHoveredNode(tool.id)}
                onMouseLeave={handleNodeLeave}
                onTouchStart={() => {
                  if (!hasFinePointer) {
                    handleTouchActivate(tool.id);
                  }
                }}
                onPointerDown={() => {
                  if (!hasFinePointer) {
                    handleTouchActivate(tool.id);
                  }
                }}
                onFocus={() => setHoveredNode(tool.id)}
                onBlur={() => setHoveredNode(null)}
                onClick={() => handleNodeClick(tool.id)}
                onKeyDown={(e) => handleNodeKeyDown(e, tool.id)}
                className="group cursor-pointer outline-none"
                style={{
                  opacity: nodeOpacity,
                  transformOrigin: `${pos.x}px ${pos.y}px`,
                  transform: isHovered ? "scale(1.05)" : "scale(1)",
                  transition:
                    shouldAnimateDiagram ? "opacity 120ms linear, transform 120ms linear" : "none",
                  pointerEvents: "auto",
                }}
              >
                {/* Keyboard focus ring, separate from the hover fill so it survives the pointer leaving */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={NODE_RADIUS + 4}
                  fill="none"
                  strokeWidth="2"
                  className="stroke-brand opacity-0 group-focus-visible:opacity-100"
                />

                {/* Filled with the canvas, so the rim and the lines stop at the node's edge. The hue
                    only tints it, so the label keeps its contrast in both themes. */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={NODE_RADIUS}
                  style={{
                    stroke: hues[tool.id],
                    fill: isHovered
                      ? `color-mix(in oklab, ${hues[tool.id]} 30%, var(--site-bg-canvas))`
                      : "var(--site-bg-canvas)",
                  }}
                  strokeWidth={isHovered || isConnected ? 3 : 2}
                />

                {/* Tool label */}
                <text
                  x={pos.x}
                  y={pos.y + 5}
                  textAnchor="middle"
                  className="pointer-events-none fill-slate-100 text-[15px] font-bold"
                >
                  {tool.shortName}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Caption. The min-height reserves the longest state (three lines on a
            phone, two from sm), so hovering a node never changes the height of
            the page and nothing slides out from under the pointer. */}
        <p
          className="text-pretty-pro mt-5 min-h-[4.5rem] text-center text-[0.9375rem] leading-6 text-slate-400 sm:min-h-12"
          aria-live="polite"
          aria-atomic="true"
        >
          {hoveredTool
            ? connectedNames
              ? `${hoveredTool.shortName} connects to ${connectedNames}`
              : `${hoveredTool.shortName} has no connections to the other core tools`
            : "Hover or tap a tool to see its connections. Select it to jump to details."}
        </p>
        {/* Stars: sum of the core tools' counts from lib/data/tldr-tool-stars.json */}
        <p className="text-center text-[0.9375rem] text-slate-500">
          {coreTools.length} tools, {formatStarCount(totalStars)}+ GitHub stars
        </p>
      </div>
    </div>
  );
}

export default TldrSynergyDiagram;
