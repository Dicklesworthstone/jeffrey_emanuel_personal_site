import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";

/**
 * The one share-card design (Open Graph and X) for every page, in the site's
 * own typefaces and dark palette. Cards must stay static: no `runtime = "edge"`
 * and no request-time APIs, so `next build` writes each one to a file. Rendered
 * on demand they took 3 to 8 seconds, and X drops a card it can't fetch in ~4.
 */

export const shareCardSize = { width: 1200, height: 630 };

/**
 * Sits in the bottom right corner: full height beside the words, or the card's
 * full width under them. JPEG, because Satori can't read WebP.
 */
type Picture = { file: string; width: number; height: number; textWidth: number };

export type ShareCard = {
  kicker: string;
  title: string;
  /** About ten words. Most people see a card ~500px wide. */
  description?: string;
  picture: Picture;
};

/** A square picture from assets/share. */
export const art = (id: string): Picture => ({ file: `share/${id}.jpg`, width: 630, height: 630, textWidth: 520 });
export const PORTRAIT: Picture = { file: "share-headshot.jpg", width: 480, height: 630, textWidth: 664 };
/** public/art/works.webp at card width. */
export const WORKS: Picture = { file: "share-works.jpg", width: 1200, height: 400, textWidth: 1088 };
/** Four of the industry engines' pictures, side by side. */
export const ENGINES: Picture = { file: "share/engines.jpg", width: 1200, height: 340, textWidth: 1088 };

/** The dark theme's roles, from app/globals.css. */
const COLOR = {
  canvas: "#0a0a0d",
  ink: "#f8f8fb",
  body: "#d0d0d9",
  brand: "#ff7a3d",
};

const asset = (file: string) => readFile(join(process.cwd(), "assets", file));
const dataUrl = async (file: string) => `data:image/jpeg;base64,${(await asset(file)).toString("base64")}`;

// Static cuts of the site's variable font, which Satori can't read.
const loadFonts = () =>
  Promise.all(
    ([400, 600, 800] as const).map(async (weight) => ({
      name: "Mona Sans",
      weight,
      data: await asset(`fonts/mona-sans-latin-${weight}-normal.woff`),
    }))
  );

/** As large as fits beside the picture with two lines of description and X's label under it. */
function titleSize(length: number, picture: Picture): number {
  if (picture.width === shareCardSize.width) return 64;
  if (picture === PORTRAIT) return length <= 14 ? 112 : 84;
  if (length <= 14) return 96;
  return length <= 34 ? 74 : 64;
}

export async function renderShareCard({ kicker, title, description, picture }: ShareCard): Promise<Response> {
  const [pictureSrc, faceSrc, fonts] = await Promise.all([
    dataUrl(picture.file),
    dataUrl("share/face.jpg"),
    loadFonts(),
  ]);
  const atFoot = picture.width === shareCardSize.width;

  const png = new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: COLOR.canvas, fontFamily: "Mona Sans" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori, not a browser */}
        <img
          src={pictureSrc}
          alt=""
          width={picture.width}
          height={picture.height}
          style={{ position: "absolute", right: 0, bottom: 0 }}
        />
        {/* X prints the page's title over the bottom left corner, so the words stay out of it. */}
        <div style={{ display: "flex", flexDirection: "column", width: picture.textWidth, margin: "44px 0 0 56px" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 28, fontWeight: 600, lineHeight: 1.2 }}>
            {picture !== PORTRAIT && (
              // eslint-disable-next-line @next/next/no-img-element -- Satori, not a browser
              <img src={faceSrc} alt="" width={72} height={72} style={{ borderRadius: 36, marginRight: 18 }} />
            )}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ color: COLOR.ink }}>Jeffrey Emanuel</span>
              <span style={{ color: COLOR.brand }}>{kicker}</span>
            </div>
          </div>
          <div
            style={{
              marginTop: atFoot ? 28 : 52,
              fontWeight: 800,
              fontSize: titleSize(title.length, picture),
              lineHeight: 1,
              letterSpacing: "-0.04em",
              color: COLOR.ink,
              textWrap: "balance",
            }}
          >
            {title.replaceAll("'", "’")}
          </div>
          {description && (
            <div style={{ marginTop: 26, fontSize: 30, lineHeight: 1.35, color: COLOR.body, textWrap: "pretty" }}>
              {description.replaceAll("'", "’")}
            </div>
          )}
        </div>
      </div>
    ),
    { ...shareCardSize, fonts }
  );

  // next/og writes only PNG, which with a picture comes to 300-700KB. Some chat apps won't show that.
  const jpeg = await sharp(await png.arrayBuffer())
    .jpeg({ quality: 86, chromaSubsampling: "4:4:4", mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "content-type": "image/jpeg" } });
}

/** Essays served by app/writing/[slug]. Titles match each post's frontmatter. */
const MARKDOWN_ARTICLES: Record<string, ShareCard> = {
  bio_inspired_architecture: {
    title: "Building a Brain, Not a Calculator",
    description: "What if a Transformer had a metabolism?",
    kicker: "Frontier Research",
    picture: art("brain"),
  },
  dr_gpt_empowering_your_healthcare_with_ai: {
    title: "Dr. GPT: Empowering Your Healthcare Decisions",
    description: "How to use AI as a tireless patient advocate.",
    kicker: "Healthcare & AI",
    picture: art("stethoscope"),
  },
  hermann_grassmann_nature_of_abstractions: {
    title: "The Lessons of Hermann Grassmann",
    description: "He invented linear algebra decades before anyone understood it.",
    kicker: "History of Math",
    picture: art("wedge"),
  },
  intro_post_discussing_blogging_system: {
    title: "Introducing a Next.js GitHub Blogging System",
    description: "Fast, simple publishing built with Next.js and Tailwind.",
    kicker: "Web Development",
    picture: art("printing-press"),
  },
  llm_introspective_compression: {
    title: "LLM Introspective Compression",
    description: "Treating context as a save state that a model can rewind to.",
    kicker: "AI Research",
    picture: art("screw-press"),
  },
  llm_multi_round_coding_tournament: {
    title: "Multi-Round LLM Coding Tournament",
    description: "Several models refine each other's code, round after round.",
    kicker: "AI Research",
    picture: art("gem"),
  },
  making_complex_code_changes_with_cc: {
    title: "Making Complex Code Changes with Claude Code",
    description: "Have the agent write a detailed plan before any code.",
    kicker: "Dev Workflow",
    picture: art("dividers"),
  },
  making_of_the_mindmap_generator: {
    title: "Engineering the Mindmap Generator",
    description: "Why exploring a document beats running it through a pipeline.",
    kicker: "Software Architecture",
    picture: art("branches"),
  },
  model_guided_math: {
    title: "11 Ways to Break the Transformer",
    description: "What happens when you let GPT-5 design its own replacement?",
    kicker: "Frontier Research",
    picture: art("power-transformer"),
  },
  nextjs_github_blogging_system: {
    title: "Next.js GitHub Markdown Blog System",
    description: "GitHub as a headless CMS, with every page static.",
    kicker: "Web Dev",
    picture: art("printing-press"),
  },
  ppp_loan_fraud_analysis: {
    title: "PPP Loan Fraud: A Data Science Detective Story",
    description: "Simple checks could have caught billions in theft.",
    kicker: "Data Science",
    picture: art("magnifier"),
  },
  protecting_against_prompt_injection: {
    title: "Protecting Against AI Prompt Injection",
    description: "How jailbreaks evolved, and why internal guardrails fail.",
    kicker: "Security",
    picture: art("syringe"),
  },
  some_thoughts_on_ai_alignment: {
    title: "Some Thoughts on AI Alignment",
    description: "The case for models that police other models.",
    kicker: "AI Safety",
    picture: art("plumb-line"),
  },
  tax_gpt_using_ai_for_tax_prep: {
    title: "TaxGPT: Using AI for Tax Prep",
    description: "Find deductions and spot errors, one chunk at a time.",
    kicker: "Taxes & AI",
    picture: art("adding-machine"),
  },
  the_most_impressive_prediction_of_all_time: {
    title: "The Most Impressive Prediction of All Time",
    description: "The 1914 memo that foresaw the war and the Russian Revolution.",
    kicker: "History & Science",
    picture: art("dominoes"),
  },
  the_short_case_for_nvda: {
    title: "The Short Case for Nvidia Stock",
    description: "Published two days before Nvidia's record $600B drop.",
    kicker: "Markets & AI",
    picture: art("chip-tower"),
  },
  what_i_learned_making_the_python_backend_for_yto: {
    title: "Building the Python Backend for YTO",
    description: "Lessons from a heavy-duty async FastAPI backend.",
    kicker: "Engineering",
    picture: art("python"),
  },
};

/** Essays with a route of their own under app/writing. */
const INTERACTIVE_ARTICLES = {
  bakery_algorithm: {
    title: "Lamport's Bakery Algorithm",
    description: "Fair turns for every process, with no atomic hardware.",
    kicker: "Algorithms",
    picture: art("bakery-queue"),
  },
  "barra-factor-model": {
    title: "Factor Risk Models and the Hedge Fund Business",
    description: "An insider's look at how pod shops manage risk.",
    kicker: "Investing",
    picture: art("balance"),
  },
  cmaes_explainer: {
    title: "The Incredible Magic of CMA-ES",
    description: "Finding the best answer when there is no gradient to follow.",
    kicker: "Algorithms",
    picture: art("basin"),
  },
  hoeffdings_d_explainer: {
    title: "My Favorite Statistical Measure: Hoeffding's D",
    description: "It catches what Pearson and Spearman miss.",
    kicker: "Statistics",
    picture: art("caliper"),
  },
  overprompting: {
    title: "The Overprompting Trap",
    description: "Why too many instructions make the output worse.",
    kicker: "AI & Prompting",
    picture: art("paper-tower"),
  },
  raptorq: {
    title: "RaptorQ: The Black Magic of Liquid Data",
    description: "One file becomes a stream of interchangeable packets.",
    kicker: "Algorithms",
    picture: art("fountain"),
  },
  "slack-mattermost-migration": {
    title: "Using AI Agents to Migrate Off Slack",
    description: "Two skills, one weekend, and 86–99% off the ongoing cost.",
    kicker: "AI Agents",
    picture: art("speech-bubble"),
  },
  "wills-and-estate-planning": {
    title: "An AI Skill for Wills & Estate Planning",
    description: "Estate-planning intake with Claude Code or Codex.",
    kicker: "AI Agents",
    picture: art("stamp-seal"),
  },
} satisfies Record<string, ShareCard>;

export const markdownArticleCardSlugs = Object.keys(MARKDOWN_ARTICLES);
export const articleCardSlugs = [...markdownArticleCardSlugs, ...Object.keys(INTERACTIVE_ARTICLES)];

/** Undefined for a slug that has no card, so the route can answer 404. */
export const markdownArticleCard = (slug: string): ShareCard | undefined =>
  Object.hasOwn(MARKDOWN_ARTICLES, slug) ? MARKDOWN_ARTICLES[slug] : undefined;

export const renderInteractiveArticleCard = (slug: keyof typeof INTERACTIVE_ARTICLES) =>
  renderShareCard(INTERACTIVE_ARTICLES[slug]);
