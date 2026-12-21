import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import TldrHero from "@/components/tldr-hero";

// Mock dependencies
vi.mock("@/lib/content", () => ({
  tldrPageData: {
    hero: {
      title: "Test Hero Title",
      subtitle: "Test Subtitle",
      description: "Test description for the hero section.",
      stats: [
        { label: "Stat One", value: "100+" },
        { label: "Stat Two", value: "50%" },
      ],
    },
  },
  // Null = no "as of" caption under the star total in these tests.
  tldrToolStarsFetchedAt: null,
}));

describe("TldrHero", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("rendering", () => {
    it("renders headline text and subtitle", () => {
      render(<TldrHero />);
      expect(screen.getByText("Test Hero Title")).toBeInTheDocument();
      expect(screen.getByText("Test Subtitle")).toBeInTheDocument();
    });

    it("renders description text", () => {
      render(<TldrHero />);
      expect(screen.getByText("Test description for the hero section.")).toBeInTheDocument();
    });

    it("renders badge text", () => {
      render(<TldrHero />);
      expect(screen.getByText("Open Source Ecosystem")).toBeInTheDocument();
    });

    it("renders stats", () => {
      render(<TldrHero />);
      // Stat values may be split across elements (number in span + suffix as text)
      expect(screen.getByText((_content, element) => element?.textContent === "100+")).toBeInTheDocument();
      expect(screen.getByText("Stat One")).toBeInTheDocument();
      expect(screen.getByText((_content, element) => element?.textContent === "50%")).toBeInTheDocument();
      expect(screen.getByText("Stat Two")).toBeInTheDocument();
    });

    it("links to the install command and the tool list further down the page", () => {
      render(<TldrHero />);
      expect(screen.getByRole("link", { name: "Install the flywheel" })).toHaveAttribute("href", "#get-started");
      expect(screen.getByRole("link", { name: "Browse the tools" })).toHaveAttribute("href", "#core-tools");
    });
  });
  
  describe("accessibility", () => {
      it("uses h1 for the main title", () => {
          render(<TldrHero />);
          const heading = screen.getByRole("heading", { level: 1 });
          expect(heading).toHaveTextContent("Test Hero Title");
      });
  });
});
