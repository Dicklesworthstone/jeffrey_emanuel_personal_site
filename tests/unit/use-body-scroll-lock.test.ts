import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useBodyScrollLock } from "@/hooks/use-body-scroll-lock";

describe("useBodyScrollLock", () => {
  // Mock window.innerWidth and document.documentElement.clientWidth
  // to simulate a scrollbar width of 15px
  const originalInnerWidth = window.innerWidth;
  const originalClientWidth = document.documentElement.clientWidth;

  beforeEach(() => {
    // Reset body styles
    document.body.style.overflow = "";
    document.body.style.paddingRight = "";
    document.documentElement.style.removeProperty("--scrollbar-width");

    // Mock dimensions for scrollbar calculation
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 1024,
    });
    Object.defineProperty(document.documentElement, "clientWidth", {
      writable: true,
      configurable: true,
      value: 1009, // 1024 - 15px scrollbar
    });
  });

  afterEach(() => {
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: originalInnerWidth,
    });
    Object.defineProperty(document.documentElement, "clientWidth", {
      writable: true,
      configurable: true,
      value: originalClientWidth,
    });
  });

  it("should lock body scroll when isLocked is true", () => {
    renderHook(() => useBodyScrollLock(true));

    expect(document.body.style.overflow).toBe("hidden");
    expect(document.body.style.paddingRight).toBe("15px");
    expect(document.documentElement.style.getPropertyValue("--scrollbar-width")).toBe("15px");
  });

  it("should not lock body scroll when isLocked is false", () => {
    renderHook(() => useBodyScrollLock(false));

    expect(document.body.style.overflow).toBe("");
    expect(document.body.style.paddingRight).toBe("");
  });

  it("should restore body scroll when unmounted", () => {
    const { unmount } = renderHook(() => useBodyScrollLock(true));

    expect(document.body.style.overflow).toBe("hidden");

    unmount();

    expect(document.body.style.overflow).toBe("");
    expect(document.body.style.paddingRight).toBe("");
    expect(document.documentElement.style.getPropertyValue("--scrollbar-width")).toBe("");
  });

  it("should handle nested locks (reference counting)", () => {
    // Mount first hook
    const hook1 = renderHook(() => useBodyScrollLock(true));
    expect(document.body.style.overflow).toBe("hidden");

    // Mount second hook
    const hook2 = renderHook(() => useBodyScrollLock(true));
    expect(document.body.style.overflow).toBe("hidden");

    // Unmount first hook - should stay locked
    hook1.unmount();
    expect(document.body.style.overflow).toBe("hidden");

    // Unmount second hook - should unlock
    hook2.unmount();
    expect(document.body.style.overflow).toBe("");
  });

  it("restores the scroll offset on unlock, unless a link inside changed the URL", () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => frames.push(cb));
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const flush = () => frames.splice(0).forEach((cb) => cb(0));
    const startHref = window.location.href;

    renderHook(() => useBodyScrollLock(true)).unmount();
    flush();
    expect(scrollTo).toHaveBeenCalledTimes(1);

    const { unmount } = renderHook(() => useBodyScrollLock(true));
    window.history.pushState(null, "", "/elsewhere#products");
    unmount();
    flush();
    expect(scrollTo).toHaveBeenCalledTimes(1);

    window.history.replaceState(null, "", startHref);
    vi.restoreAllMocks();
  });

  it("keeps the scroll offset when one overlay hands over to another", () => {
    const frames = new Map<number, FrameRequestCallback>();
    let nextFrame = 1;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      frames.set(nextFrame, cb);
      return nextFrame++;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => void frames.delete(id));
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const scrollY = vi.spyOn(window, "scrollY", "get").mockReturnValue(640);

    const menu = renderHook(() => useBodyScrollLock(true));
    // While the body is fixed the page reads as scrolled to the top.
    scrollY.mockReturnValue(0);
    menu.unmount();
    const search = renderHook(() => useBodyScrollLock(true));
    expect(document.body.style.top).toBe("-640px");

    search.unmount();
    frames.forEach((cb) => cb(0));
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 640 }));
    vi.restoreAllMocks();
  });

  it("should update when isLocked changes", () => {
    const { rerender } = renderHook(({ locked }) => useBodyScrollLock(locked), {
      initialProps: { locked: false },
    });

    expect(document.body.style.overflow).toBe("");

    // Enable lock
    rerender({ locked: true });
    expect(document.body.style.overflow).toBe("hidden");

    // Disable lock
    rerender({ locked: false });
    expect(document.body.style.overflow).toBe("");
  });
});
