import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/**
 * The one share-card design (Open Graph and X) for every page, in the site's
 * own typefaces and dark palette. Cards must stay static: no `runtime = "edge"`
 * and no request-time APIs, so `next build` writes each one to a file. Rendered
 * on demand they took 3 to 8 seconds, and X drops a card it can't fetch in ~4.
 */

export const shareCardSize = { width: 1200, height: 630 };

export type ShareCard = {
  kicker: string;
  title: string;
  description?: string;
  /** Fills the right-hand side, full height. Path from the repo root. */
  image?: { file: string; width: number };
  /** The homepage picture across the foot of the card. The title moves up; there is no room for a description. */
  works?: boolean;
};

export const PORTRAIT = { file: "assets/share-headshot.jpg", width: 400 };
/** public/art/works.webp at card width, as a JPEG because Satori can't read WebP. */
const WORKS = { file: "assets/share-works.jpg", height: 400 };

/** The dark theme's roles, from app/globals.css. */
const COLOR = {
  canvas: "#0a0a0d",
  ink: "#f8f8fb",
  body: "#d0d0d9",
  brand: "#ff7a3d",
};

const asset = (file: string) => readFile(join(process.cwd(), file));

// Static cuts of the site's variable font, which Satori can't read.
const loadFonts = () =>
  Promise.all(
    ([400, 600, 800] as const).map(async (weight) => ({
      name: "Mona Sans",
      weight,
      data: await asset(`assets/fonts/mona-sans-latin-${weight}-normal.woff`),
    }))
  );

/** As large as the title's length allows: most people see these ~500px wide. */
function titleSize(length: number, narrow: boolean): number {
  if (narrow) return length <= 20 ? 96 : length <= 42 ? 76 : 64;
  return length <= 30 ? 116 : length <= 48 ? 96 : 82;
}

const dataUrl = async (file: string) =>
  `data:image/${file.endsWith(".png") ? "png" : "jpeg"};base64,${(await asset(file)).toString("base64")}`;

export async function renderShareCard({ kicker, title, description, image, works }: ShareCard): Promise<ImageResponse> {
  const imageSrc = image && (await dataUrl(image.file));
  const worksSrc = works && (await dataUrl(WORKS.file));

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: COLOR.canvas, fontFamily: "Mona Sans" }}>
        {worksSrc && (
          // eslint-disable-next-line @next/next/no-img-element -- Satori, not a browser
          <img
            src={worksSrc}
            alt=""
            width={shareCardSize.width}
            height={WORKS.height}
            style={{ position: "absolute", left: 0, bottom: 0 }}
          />
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: works ? "flex-start" : "space-between",
            flex: 1,
            padding: "48px 56px 60px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, fontWeight: 600 }}>
            <span style={{ color: COLOR.ink }}>Jeffrey Emanuel</span>
            <span style={{ color: COLOR.brand }}>{kicker}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: works ? 28 : 0 }}>
            <div
              style={{
                fontWeight: 800,
                fontSize: works ? 70 : titleSize(title.length, Boolean(image)),
                lineHeight: 1,
                letterSpacing: "-0.04em",
                color: COLOR.ink,
                textWrap: "balance",
              }}
            >
              {title.replaceAll("'", "’")}
            </div>
            {description && (
              <div style={{ marginTop: 28, fontSize: 31, lineHeight: 1.35, color: COLOR.body, textWrap: "pretty" }}>
                {description.replaceAll("'", "’")}
              </div>
            )}
          </div>
        </div>
        {!works && (
          <div
            style={{
              position: "absolute",
              left: 0,
              bottom: 0,
              width: shareCardSize.width - (image?.width ?? 0),
              height: 14,
              background: COLOR.brand,
            }}
          />
        )}
        {image && imageSrc && (
          // eslint-disable-next-line @next/next/no-img-element -- Satori, not a browser
          <img src={imageSrc} alt="" width={image.width} height={shareCardSize.height} style={{ objectFit: "cover" }} />
        )}
      </div>
    ),
    { ...shareCardSize, fonts: await loadFonts() }
  );
}

/** Essays served by app/writing/[slug]. Titles match each post's frontmatter. */
const MARKDOWN_ARTICLES: Record<string, ShareCard> = {
  bio_inspired_architecture: {
    title: "Building a Brain, Not a Calculator",
    description: "A bio-inspired architecture for AI systems with metabolic, adaptive behavior instead of static weights.",
    kicker: "Frontier Research",
  },
  dr_gpt_empowering_your_healthcare_with_ai: {
    title: "Dr. GPT: Empowering Your Healthcare Decisions",
    description: "A workflow for using AI as a patient advocate across fragmented records, diagnoses, and treatments.",
    kicker: "Healthcare & AI",
  },
  hermann_grassmann_nature_of_abstractions: {
    title: "The Lessons of Hermann Grassmann",
    description: "How a radical abstraction reshaped modern mathematics despite decades of rejection.",
    kicker: "History of Math",
  },
  intro_post_discussing_blogging_system: {
    title: "Introducing a Next.js GitHub Blogging System",
    description: "A pragmatic architecture for markdown-driven publishing with static generation and fast iteration.",
    kicker: "Web Development",
  },
  llm_introspective_compression: {
    title: "LLM Introspective Compression",
    description: "Treating context as a save state to unlock better backtracking, memory, and iterative reasoning.",
    kicker: "AI Research",
  },
  llm_multi_round_coding_tournament: {
    title: "Multi-Round LLM Coding Tournament",
    description: "A framework where multiple models iteratively review and improve code to escape local optima.",
    kicker: "AI Research",
  },
  making_complex_code_changes_with_cc: {
    title: "Making Complex Code Changes with Claude Code",
    description: "Separate planning from implementation to increase reliability on non-trivial code transformations.",
    kicker: "Dev Workflow",
  },
  making_of_the_mindmap_generator: {
    title: "Engineering the Mindmap Generator",
    description: "Why non-linear exploration beats simple pipelines for extracting structure from complex documents.",
    kicker: "Software Architecture",
  },
  model_guided_math: {
    title: "11 Ways to Break the Transformer",
    description: "A model-guided exploration across geometry, algebra, and alternative representational systems.",
    kicker: "Frontier Research",
  },
  nextjs_github_blogging_system: {
    title: "Next.js GitHub Markdown Blog System",
    description: "Using GitHub as a headless CMS with static generation for speed, scale, and versioned publishing.",
    kicker: "Web Dev",
  },
  ppp_loan_fraud_analysis: {
    title: "PPP Loan Fraud: A Data Science Detective Story",
    description: "How simple heuristics and network analysis could have caught large-scale financial abuse.",
    kicker: "Data Science",
  },
  protecting_against_prompt_injection: {
    title: "Protecting Against AI Prompt Injection",
    description: "How jailbreaks evolved, and why external guardrails hold up better than internal ones.",
    kicker: "Security",
  },
  some_thoughts_on_ai_alignment: {
    title: "Some Thoughts on AI Alignment",
    description: "Why external monitoring and enforcement may scale better than internal constraints.",
    kicker: "AI Safety",
  },
  tax_gpt_using_ai_for_tax_prep: {
    title: "TaxGPT: Using AI for Tax Prep",
    description: "Chunking dense financial records into model-friendly units to find deductions and reduce errors.",
    kicker: "Utility",
  },
  the_most_impressive_prediction_of_all_time: {
    title: "The Most Impressive Prediction of All Time",
    description: "A historical case study in forecasting, evidence, and disciplined Bayesian updating.",
    kicker: "History & Science",
  },
  the_short_case_for_nvda: {
    title: "The Short Case for Nvidia Stock",
    description: "The essay on valuation and AI economics, published two days before Nvidia's record $600B drop.",
    kicker: "Markets & AI",
  },
  what_i_learned_making_the_python_backend_for_yto: {
    title: "Building the Python Backend for YTO",
    description: "Lessons from shipping an async FastAPI backend with heavy workloads and concurrency constraints.",
    kicker: "Engineering",
  },
};

/** Essays with a route of their own under app/writing. */
const INTERACTIVE_ARTICLES = {
  bakery_algorithm: {
    title: "Lamport's Bakery Algorithm",
    description: "A visual deep dive into fair mutual exclusion without atomic hardware primitives.",
    kicker: "Algorithms",
  },
  "barra-factor-model": {
    title: "Factor Risk Models and the Hedge Fund Business",
    description: "An insider's look at how factor models shape incentives, crowding, and risk in multi-manager platforms.",
    kicker: "Investing",
  },
  cmaes_explainer: {
    title: "The Incredible Magic of CMA-ES",
    description: "An interactive guide to covariance adaptation in black-box optimization where gradients fail.",
    kicker: "Algorithms",
  },
  hoeffdings_d_explainer: {
    title: "My Favorite Statistical Measure: Hoeffding's D",
    description: "A non-parametric measure that catches non-linear dependence where Pearson and Spearman fail.",
    kicker: "Statistics",
  },
  overprompting: {
    title: "The Overprompting Trap",
    description: "Why giving AI models too many constraints makes the output worse, and a two-phase workflow that helps.",
    kicker: "AI & Prompting",
  },
  raptorq: {
    title: "RaptorQ: The Black Magic of Liquid Data",
    description: "How fountain codes turn one file into a stream of interchangeable packets.",
    kicker: "Algorithms",
  },
  "slack-mattermost-migration": {
    title: "Using AI Agents to Migrate Off Slack",
    description: "Two paired skills, one focused weekend, and an 86–99% cut in ongoing cost.",
    kicker: "AI Agents",
    image: { file: "app/writing/slack-mattermost-migration/og-illustration.png", width: 520 },
  },
  "wills-and-estate-planning": {
    title: "An AI Skill for Wills & Estate Planning",
    description: "A Claude Code and Codex skill for estate-planning intake.",
    kicker: "AI Agents",
    image: { file: "app/writing/wills-and-estate-planning/og-illustration.png", width: 520 },
  },
} satisfies Record<string, ShareCard>;

export const markdownArticleCardSlugs = Object.keys(MARKDOWN_ARTICLES);
export const articleCardSlugs = [...markdownArticleCardSlugs, ...Object.keys(INTERACTIVE_ARTICLES)];

/** Undefined for a slug that has no card, so the route can answer 404. */
export const markdownArticleCard = (slug: string): ShareCard | undefined =>
  Object.hasOwn(MARKDOWN_ARTICLES, slug) ? MARKDOWN_ARTICLES[slug] : undefined;

export const renderInteractiveArticleCard = (slug: keyof typeof INTERACTIVE_ARTICLES) =>
  renderShareCard(INTERACTIVE_ARTICLES[slug]);
