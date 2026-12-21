import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import SectionShell from "../section-shell";

describe("SectionShell", () => {
  it("renders with required props", () => {
    render(
      <SectionShell title="Test Title">
        <div>Test children</div>
      </SectionShell>
    );

    expect(screen.getByRole("heading", { name: "Test Title" })).toBeInTheDocument();
    expect(screen.getByText("Test children")).toBeInTheDocument();
  });

  it("renders h2 by default", () => {
    render(
      <SectionShell title="Default Heading">
        <div>Content</div>
      </SectionShell>
    );

    const heading = screen.getByRole("heading", { name: "Default Heading" });
    expect(heading.tagName).toBe("H2");
  });

  it("renders h1 when headingLevel is 1", () => {
    render(
      <SectionShell title="Main Heading" headingLevel={1}>
        <div>Content</div>
      </SectionShell>
    );

    const heading = screen.getByRole("heading", { name: "Main Heading" });
    expect(heading.tagName).toBe("H1");
  });

  it("renders eyebrow text when provided", () => {
    render(
      <SectionShell title="Title" eyebrow="Test Eyebrow">
        <div>Content</div>
      </SectionShell>
    );

    expect(screen.getByText("Test Eyebrow")).toBeInTheDocument();
  });

  it("renders kicker text when provided", () => {
    render(
      <SectionShell title="Title" kicker="This is a description">
        <div>Content</div>
      </SectionShell>
    );

    expect(screen.getByText("This is a description")).toBeInTheDocument();
  });

  it("renders the aside (a CTA or link) with the header, before the content", () => {
    render(
      <SectionShell title="Title" aside={<a href="https://example.com">Browse every project</a>}>
        <div>Content</div>
      </SectionShell>
    );

    const link = screen.getByRole("link", { name: "Browse every project" });
    const follows = link.compareDocumentPosition(screen.getByText("Content"));
    expect(follows & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("puts the header beside the content in the split layout only", () => {
    const { rerender } = render(
      <SectionShell title="Title" layout="split">
        <div>Content</div>
      </SectionShell>
    );
    expect(document.querySelector("section")).toHaveClass("lg:grid");

    rerender(
      <SectionShell title="Title">
        <div>Content</div>
      </SectionShell>
    );
    expect(document.querySelector("section")).not.toHaveClass("lg:grid");
  });

  it("sets id on section and heading", () => {
    render(
      <SectionShell title="Title" id="test-section">
        <div>Content</div>
      </SectionShell>
    );

    const section = document.getElementById("test-section");
    expect(section).toBeInTheDocument();
    expect(section?.tagName).toBe("SECTION");

    const heading = screen.getByRole("heading", { name: "Title" });
    expect(heading).toHaveAttribute("id", "test-section-heading");
  });

  it("applies aria-labelledby to section", () => {
    render(
      <SectionShell title="Title" id="aria-test">
        <div>Content</div>
      </SectionShell>
    );

    const section = document.getElementById("aria-test");
    expect(section).toHaveAttribute("aria-labelledby", "aria-test-heading");
  });

  it("applies custom className", () => {
    render(
      <SectionShell title="Title" className="custom-class">
        <div>Content</div>
      </SectionShell>
    );

    const section = document.querySelector("section");
    expect(section).toHaveClass("custom-class");
  });

  it("renders children correctly", () => {
    render(
      <SectionShell title="Title">
        <p>First paragraph</p>
        <p>Second paragraph</p>
      </SectionShell>
    );

    expect(screen.getByText("First paragraph")).toBeInTheDocument();
    expect(screen.getByText("Second paragraph")).toBeInTheDocument();
  });
});
