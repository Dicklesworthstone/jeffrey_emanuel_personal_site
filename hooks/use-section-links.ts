"use client";

import { useEffect, type RefObject } from "react";

/** A section this close to where its link puts it counts as "not scrolled away from". */
const IN_PLACE_PX = 40;

/** Distance from the top of the page, ignoring transforms (sections slide in as they appear). */
function pageTop(element: HTMLElement) {
  let top = element.offsetTop;
  let parent = element.offsetParent as HTMLElement | null;
  while (parent) {
    top += parent.offsetTop + parent.clientTop;
    parent = parent.offsetParent as HTMLElement | null;
  }
  return top;
}

/**
 * Makes `#section` links land on their section in an article whose figures load
 * as the reader gets near them. A figure loading above the section changes the
 * page's height and pushes the section away, so after the jump the section is
 * held in place until the reader scrolls. This covers links inside the article
 * and arriving at the page with a hash.
 *
 * `onFollow` runs when a link inside the article is used; pass a stable function.
 */
export function useSectionLinks(
  articleRef: RefObject<HTMLElement | null>,
  onFollow?: (id: string) => void,
) {
  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;

    let section: HTMLElement | null = null;
    // The scroll position that has the section in place; null once the reader moves on.
    let heldAt: number | null = null;
    let justClicked = false;

    const find = (hash: string) => {
      const element = document.getElementById(hash.slice(1));
      return element && article.contains(element) ? element : null;
    };
    const restingPlace = (element: HTMLElement) => {
      const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
      const lowest = document.documentElement.scrollHeight - window.innerHeight;
      return Math.max(0, Math.min(pageTop(element) - margin, lowest));
    };
    const jump = () => {
      if (!section) return;
      window.scrollTo({ top: restingPlace(section), behavior: "instant" });
      heldAt = window.scrollY;
    };
    const checkPlace = () => {
      const inPlace = section && Math.abs(window.scrollY - restingPlace(section)) <= IN_PLACE_PX;
      heldAt = inPlace ? window.scrollY : null;
    };

    const onScroll = () => {
      // Our own jump, reported a frame later: the page may have grown since.
      if (heldAt !== null && Math.abs(window.scrollY - heldAt) <= 1) return;
      checkPlace();
    };
    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const target = link && find(link.hash);
      if (!target) return;
      section = target;
      onFollow?.(target.id);
      // The browser follows the link itself (address, keyboard focus), and first
      // notes where the reader was, for the Back button. So jump only after that.
      if (link.hash === window.location.hash) jump();
      else justClicked = true;
    };
    const onHashChange = () => {
      // Only after a click: Back and Forward restore the reader's own position.
      if (justClicked) jump();
      justClicked = false;
    };
    const resizeObserver = new ResizeObserver(() => {
      if (heldAt !== null) jump();
    });

    section = find(window.location.hash);
    checkPlace();
    article.addEventListener("click", onClick);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onHashChange);
    resizeObserver.observe(document.body);
    return () => {
      article.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onHashChange);
      resizeObserver.disconnect();
    };
  }, [articleRef, onFollow]);
}
