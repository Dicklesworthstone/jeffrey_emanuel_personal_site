import tldrToolStarsData from "./data/tldr-tool-stars.json";
import { formatStarCount, parseStarCount } from "./format-stars";
import type { Product } from "./site-config";

// siteConfig / navItems live in ./site-config (a small, dependency-free module)
// so the root-layout chrome can import them without pulling this whole file
// into every route's client bundle. Re-exported here so this stays the single
// import path for site content per AGENTS.md.
export { siteConfig, navItems, headerNavItems, products } from "./site-config";
export type { NavItem, Product } from "./site-config";

export type Stat = {
  label: string;
  value: string;
  helper?: string;
  /**
   * Month the figure was last updated ("Dec 2026"). Set on stats that are
   * frozen in this file; leave undefined when the value is fetched live.
   * `bun run update-stats` keeps the star count's month current.
   */
  asOf?: string;
};

export const heroStats: Stat[] = [
  {
    label: "GitHub Stars",
    value: "35.2K+",
    asOf: "Dec 2026",
  },
  {
    label: "Open-source projects",
    value: "220+",
  },
  {
    label: "Audience on X",
    value: "51K+",
    asOf: "Dec 2026",
  },
];

export const heroContent = {
  title: "I build tools for AI agents, then use them to build everything else.",
  intro:
    "I'm Jeffrey Emanuel. After about a decade as a hedge fund analyst, I write the software that lets a crowd of AI agents work as one team. Then I point them at whatever I'm curious about: databases, robots, sheet music, freight trains, Einstein.",
  primaryCta: {
    label: "Work with me",
    href: "/consulting",
  },
  secondaryCta: {
    label: "See my products",
    href: "#products",
  },
} as const;

/** The consulting offer in two sentences: the homepage section and the end of finance essays. */
export const consultingPitch = {
  title: "Put AI agents to work at your firm",
  intro:
    "I spent about a decade as a long/short equity analyst, at funds including Millennium and Balyasny. Now I help hedge funds and private equity firms put AI agents to work, using open-source AI infrastructure I wrote and run every day.",
} as const;

/**
 * GitHub's contribution calendar for the past year, one number per day, drawn
 * as the volume chart on the homepage. A snapshot: refresh it, along with
 * the star counts, by running GITHUB_TOKEN=$(gh auth token) bun run update-stats
 */
export const contributionYear = {
  start: "2025-12-21",
  end: "2026-12-21",
  total: 478_282,
  daily: [
    559, 303, 124, 180, 466, 191, 88, 207, 622, 837, 346, 91, 114, 312, 775, 927, 870, 349, 486, 574, 1383, 909, 1389,
    411, 468, 823, 797, 1454, 920, 655, 836, 1354, 584, 673, 606, 811, 905, 1880, 1449, 1093, 1149, 465, 1118, 557,
    1006, 792, 1403, 1566, 980, 1461, 1948, 1370, 763, 1380, 1943, 1988, 1582, 1879, 601, 417, 645, 916, 600, 796, 414,
    380, 573, 614, 536, 445, 291, 681, 875, 532, 424, 455, 878, 429, 770, 720, 987, 989, 582, 450, 663, 422, 449, 500,
    390, 549, 1151, 601, 734, 582, 451, 259, 383, 218, 120, 222, 256, 329, 299, 210, 31, 122, 349, 321, 128, 327, 811,
    830, 114, 283, 328, 632, 673, 917, 1519, 1094, 983, 1397, 2052, 1490, 1684, 1038, 1213, 1640, 1881, 1043, 864, 1247,
    1382, 1668, 924, 2057, 1776, 2542, 2529, 1403, 1579, 854, 1033, 1207, 1324, 758, 2391, 1355, 1021, 1002, 1249, 1360,
    2958, 1465, 1426, 780, 436, 580, 401, 218, 196, 1, 345, 844, 1051, 1134, 1426, 764, 1211, 1194, 949, 470, 716, 640,
    1066, 802, 792, 373, 1167, 3278, 844, 1352, 1306, 937, 137, 590, 1042, 884, 742, 869, 2523, 1471, 1524, 1131, 913,
    942, 538, 726, 840, 789, 732, 1218, 1251, 1909, 1558, 1101, 862, 1250, 646, 457, 42, 131, 102, 1001, 794, 780, 823,
    894, 556, 439, 761, 515, 2293, 919, 1098, 1089, 2399, 1675, 1103, 687, 1770, 1239, 1029, 627, 1074, 580, 1933, 1483,
    2749, 2084, 2534, 1181, 696, 1635, 1404, 1870, 3451, 2270, 1898, 2279, 1378, 1115, 816, 1329, 1540, 2201, 1514,
    1683, 1129, 683, 824, 1171, 1189, 951, 941, 1174, 1018, 1202, 2496, 2266, 4052, 2551, 3934, 2073, 2272, 3222, 1977,
    3401, 2254, 2017, 1870, 2008, 620, 517, 386, 489, 327, 1228, 2513, 2557, 2459, 2047, 2705, 2127, 2217, 2623, 4533,
    3944, 2452, 1575, 1572, 1604, 1746, 2454, 1977, 1913, 1901, 1444, 1609, 1943, 2190, 1712, 1650, 2798, 2606, 3156,
    2530, 3541, 2318, 3822, 2833, 2365, 3457, 2144, 2113, 1933, 2509, 1676, 2474, 1331, 355, 524, 1101, 451, 2122, 1945,
    2390, 2901, 2702, 2174, 2334, 3651, 2888, 2548, 4980, 4502, 3105, 2544, 1264, 1365, 2350, 3553, 2390, 1122, 1527,
    1536, 1847, 3342, 2697, 1625, 1777, 1691, 1931, 1449, 1763, 907,
  ],
};

/**
 * What got the most work in the two weeks to `end`: commits on each repo's
 * default branch and lines added over the window. `bun run update-stats` copies
 * this from the "building now" table in the public GitHub profile README.
 */
export const buildingNow = {
  end: "2026-12-21",
  projects: [
    { name: "FrankenRobotics", href: "https://github.com/Dicklesworthstone/franken_robotics", commits: 1688, linesAdded: 1012461 },
    { name: "FrankenSim", href: "https://github.com/Dicklesworthstone/frankensim", commits: 1479, linesAdded: 1986507 },
    { name: "Remote Compilation Helper", href: "https://github.com/Dicklesworthstone/remote_compilation_helper", commits: 1091, linesAdded: 230517 },
    { name: "FrankenEngine", href: "https://github.com/Dicklesworthstone/franken_engine", commits: 974, linesAdded: 216507 },
    { name: "Eidetic Engine CLI", href: "https://github.com/Dicklesworthstone/eidetic_engine_cli", commits: 803, linesAdded: 115163 },
    { name: "FrankenTextiles", href: "https://github.com/Dicklesworthstone/franken_textiles", commits: 800, linesAdded: 1186484 },
    { name: "FrankenForestry", href: "https://github.com/Dicklesworthstone/franken_forestry", commits: 753, linesAdded: 399333 },
    { name: "FrankenGit", href: "https://github.com/Dicklesworthstone/frankengit", commits: 744, linesAdded: 394590 },
    { name: "FrankenOS", href: "https://github.com/Dicklesworthstone/frankenos", commits: 665, linesAdded: 591067 },
    { name: "FrankenNode", href: "https://github.com/Dicklesworthstone/franken_node", commits: 627, linesAdded: 234473 },
    { name: "FrankenLean", href: "https://github.com/Dicklesworthstone/franken_lean", commits: 605, linesAdded: 2452941 },
    { name: "FrankenChemistry", href: "https://github.com/Dicklesworthstone/franken_chemistry", commits: 540, linesAdded: 1112385 },
  ],
};

/** What clients hire me for. The homepage shows titles and summaries; /consulting shows all of it. */
export const consultingOfferings = [
  {
    title: "Workflow and automation design",
    summary: "Agent pipelines for research, diligence and operations, with people kept in the loop where it matters.",
    items: [
      "Mapping where LLMs and agents can safely sit in your process.",
      "Designing agentic pipelines around SmartEdgar, MCP Agent Mail, and bespoke tools.",
      "Building guardrails so humans stay in the loop on the decisions that matter.",
    ],
  },
  {
    title: "Market and risk analysis",
    summary: "How AI changes the earnings power of the names you own, and where over-earning risk may show up next.",
    items: [
      "Deep dives on AI-sensitive names across the stack.",
      "Scenario work around shifts like DeepSeek, cheaper inference, and new architectures.",
      "Identifying where Nvidia-style over-earning risk might show up next.",
    ],
  },
  {
    title: "Staff enablement",
    summary: "Playbooks that help analysts and PMs get real work out of frontier models and coding agents.",
    items: [
      "Playbooks for analysts and PMs using frontier models and coding agents effectively.",
      "Concrete examples of using AI tools to refactor large codebases.",
      "Pragmatic guidance on where AI is genuinely accretive vs. distracting.",
    ],
  },
  {
    title: "IC and boardroom sessions",
    summary: "One-off or recurring briefings for PMs, deal teams and boards, with memos you can circulate.",
    items: [
      "One-off or recurring briefings on the state of AI.",
      "Sector-specific sessions for PMs or PE deal teams.",
      "Written memos that can be circulated to LPs and internal stakeholders.",
    ],
  },
] as const;

/**
 * Well-known people who starred the repositories, by GitHub login, in the order
 * shown: the homepage takes the first 36, and a project's page takes its own
 * stargazers from the whole list. Only people listed here appear on the site,
 * and only while lib/data/stargazer-intelligence.json still finds their star.
 * Before adding someone, check the claim against the project's contributors or
 * the person's own profile.
 */
export const stargazersKnownFor: Record<string, string> = {
  jeresig: "Created jQuery",
  wesm: "Created pandas",
  StefanKarpinski: "Co-created Julia",
  ggerganov: "Created llama.cpp",
  bryanhelmig: "Co-founded Zapier",
  jvanzyl: "Created Apache Maven",
  hammer: "Co-founded Cloudera",
  simonw: "Created Datasette",
  trustin: "Created Netty",
  elan: "Co-founded Plex",
  davidkpiano: "Created XState",
  dguido: "CEO of Trail of Bits",
  andris9: "Created Nodemailer",
  jallspaw: "Former CTO of Etsy",
  gabrielecirulli: "Created 2048",
  samyk: "Security researcher, PoisonTap",
  omarsar: "Prompt Engineering Guide",
  delvedor: "Co-created Fastify",
  matchai: "Created Starship",
  shazow: "Created urllib3",
  "ishaan-jaff": "Co-founded LiteLLM",
  jlevy: "The Art of Command Line",
  cryppadotta: "Created Paperclip",
  mrexodia: "Created x64dbg",
  rarkins: "Created Renovate",
  SaltyAom: "Created Elysia",
  antonbabenko: "Terraform AWS modules",
  thomasdavis: "Co-founded cdnjs",
  jb55: "Created Damus",
  Byron: "Created gitoxide",
  mckaywrigley: "Created Chatbot UI",
  minimaxir: "Big List of Naughty Strings",
  rstacruz: "Created NProgress",
  STRML: "Created React Grid Layout",
  pirate: "Created ArchiveBox",
  therustmonk: "Created Yew",

  abhiaiyer91: "Co-founded Mastra",
  rufuspollock: "Founded Open Knowledge Foundation",
  "max-sixty": "Created PRQL",
  indirect: "Bundler for Ruby",
  saghul: "Jitsi and libuv",
  flybayer: "Created Blitz.js",
  jnunemaker: "Created HTTParty",
  Dimillian: "Created Ice Cubes",
  obie: "Wrote The Rails Way",
  lmammino: "Co-wrote Node.js Design Patterns",
  maartenbreddels: "Created Vaex",
  idanov: "Created Kedro",
  rogeralsing: "Created Akka.NET",
  petethepig: "Co-founded Pyroscope",
  joedevon: "Global Accessibility Awareness Day",
  webchick: "Drupal core developer",
  afalk42: "Co-created XMLSpy",
  rom1504: "Created img2dataset",
  TheoCoombes: "Co-founded LAION",
  firmai: "Financial Machine Learning",
  elie222: "Created Inbox Zero",
  mpociot: "Created Expose",
  PaulLeCam: "Created React Leaflet",
  has2k1: "Created plotnine",
  adbar: "Created Trafilatura",
  macournoyer: "Created Thin",
  basnijholt: "Adaptive Lighting for Home Assistant",
  byt3bl33d3r: "Created CrackMapExec",
  koala73: "Created World Monitor",
  "transitive-bullshit": "Created Agentic",
  cathrynlavery: "Founded BestSelf Co.",
  PatrickJS: "Awesome Cursor Rules",
  hesreallyhim: "Awesome Claude Code",
  "code-yeongyu": "Created Oh My OpenAgent",
  "Yeachan-Heo": "Created Oh My ClaudeCode",
  prakhar1989: "Awesome Courses",
  fxsjy: "Created jieba",
  huacnlee: "Created AutoCorrect",
};

/** Homepage open-source section. Each tool `id` is one of tldrFlywheelTools. */
export const openSourceContent = {
  title: "The tools that make it possible are free",
  body: "I call them the Agentic Coding Flywheel: 14 tools that let coding agents message each other, remember past sessions and stay out of trouble. I run 10 or more agents at a time on them.",
  tools: [
    { id: "dcg", summary: "Stops an agent before it runs something destructive" },
    { id: "mail", summary: "Messages, threads and file reservations between agents" },
    { id: "bv", summary: "Graph analysis that picks the task unblocking the most work" },
    { id: "acfs", summary: "Turns a fresh server into a full agent workstation" },
    { id: "cass", summary: "Near-instant search across every past agent session" },
    { id: "cm", summary: "Memory that carries lessons from one session to the next" },
    { id: "ntm", summary: "Runs a swarm of agents as one team in tmux" },
    { id: "ubs", summary: "Catches common bugs with 1,000+ detection rules" },
  ],
} as const;

/**
 * Work with no site of its own yet, one short sentence under the homepage's
 * list of sites. Public repositories only; the rest are on /projects.
 */
export const alsoBuilding = [
  { label: "a Snowflake driver", href: "https://github.com/Dicklesworthstone/franken_snowflake" },
  { label: "a clean-room Redis", href: "https://github.com/Dicklesworthstone/frankenredis" },
  { label: "a JavaScript runtime", href: "https://github.com/Dicklesworthstone/franken_node" },
] as const;

/**
 * Narrated math explainers on YouTube, rendered with FrankenManim. Titles match the videos'.
 */
export const mathFilms = {
  channel: "https://www.youtube.com/@JeffsMathExplainers",
  count: "40+",
  featured: [
    { id: "x0-ux9BaUOA", title: "How to Teach a Computer to Simulate a Fluid" },
    { id: "ClfQxZISnX0", title: "The Equation Behind All of Reality" },
    { id: "sIQ1dZBHZGo", title: "How Linear Algebra Can Help Make a Better Bridge" },
    { id: "X5TYuaA8OY4", title: "The Boundary Trick Behind Stokes' Theorem" },
    { id: "sF6J-DlMq5Q", title: "The Math Behind FrankenRobotics" },
    { id: "F0n42EMP5TY", title: "Five Math Paradoxes That Stop Being Impossible" },
  ],
} as const;

// ============================================================================
// ENDORSEMENTS
// ============================================================================

export type EndorsementSource = "linkedin" | "twitter" | "podcast" | "email" | "other";

export interface Endorsement {
  id: string;
  quote: string;
  author: {
    name: string;
    title?: string;
    company?: string;
    avatar?: string;
  };
  source: {
    type: EndorsementSource;
    url?: string;
    platform?: string;
  };
  date?: string;
  tags: string[];
  featured: boolean;
  context?: string;
}

export const endorsements: Endorsement[] = [
  {
    id: "naval-ravikant",
    quote: "Come for the trade, stay for the dazzling 60-minute education on the state of AI.",
    author: {
      name: "Naval Ravikant",
      title: "Founder",
      company: "AngelList",
    },
    source: {
      type: "twitter",
      url: "https://x.com/naval/status/1883751264082969057",
      platform: "X/Twitter",
    },
    date: "2025",
    tags: ["nvidia", "ai", "finance"],
    featured: true,
    context: "Sharing Jeffrey's Nvidia short thesis",
  },
  {
    id: "levine-nvidia",
    // Every source quoting Levine (MarketWatch via Slashdot) has "...ever."; no
    // source has "ever written". Which column carries it is unconfirmed: see bd-fqc5.
    quote: "A candidate for the most impactful short research report ever.",
    author: {
      name: "Matt Levine",
      title: "Columnist",
      company: "Bloomberg",
    },
    source: {
      type: "other",
      url: "https://www.bloomberg.com/opinion/articles/2025-01-28/deepseek-disruption-has-its-upside",
      platform: "Bloomberg Opinion",
    },
    date: "2025",
    tags: ["nvidia", "finance", "research"],
    featured: true,
    context: "On Jeffrey's Nvidia short thesis essay",
  },
  {
    id: "bankless-interview",
    quote: "This is one of the most thorough analyses of a company I've ever seen. The level of detail is extraordinary.",
    author: {
      name: "Ryan Sean Adams",
      title: "Host",
      company: "Bankless",
    },
    source: {
      type: "podcast",
      url: "https://www.bankless.com/podcast/deepseek-r1-the-short-case-for-nvidia-stock-jeffrey-emanuel",
      platform: "Bankless Podcast",
    },
    date: "2025",
    tags: ["nvidia", "podcast", "research"],
    featured: true,
    context: "During Bankless podcast interview",
  },
  {
    id: "slashdot-feature",
    // The story's own headline. The previous quote ("Emanuel's essay went viral
    // across finance Twitter...") appears nowhere in the Slashdot story.
    quote: "One Blogger Helped Spark NVIDIA's $600B Stock Collapse",
    author: {
      name: "Slashdot Editors",
      company: "Slashdot",
    },
    source: {
      type: "other",
      url: "https://hardware.slashdot.org/story/25/02/01/2235213/one-blogger-helped-spark-nvidias-600b-stock-collapse",
      platform: "Slashdot",
    },
    date: "2025",
    tags: ["nvidia", "media", "tech"],
    featured: false,
    context: "Slashdot feature coverage",
  },
  {
    id: "willison-nvidia",
    quote:
      "Long, excellent...capturing the current state of the AI/LLM industry. Jeffrey has a rare combination of experience in both computer science and investment analysis.",
    author: {
      name: "Simon Willison",
      title: "Creator",
      company: "Datasette",
    },
    source: {
      type: "other",
      url: "https://simonwillison.net/2025/Jan/27/deepseek-nvidia/",
      platform: "Personal Blog",
    },
    date: "2025",
    tags: ["nvidia", "tech", "ai"],
    featured: false,
    context: "Analysis of the Nvidia short thesis",
  },
  {
    id: "steve-yegge",
    quote:
      "A top-tier engineer, mathematician, AI researcher, and hedge-fund financier, equally rarified-air at all of them.",
    author: {
      name: "Steve Yegge",
      title: "Creator of Beads, Ex-Google / Ex-Amazon",
      company: "Medium",
    },
    source: {
      type: "other",
      // The specific post the quote comes from ("Beads Best Practices"), not
      // the blog root, so the claim stays verifiable as newer posts land.
      url: "https://steve-yegge.medium.com/beads-best-practices-2db636b9760c",
      platform: "Medium",
    },
    date: "2026",
    tags: ["flywheel", "ai", "engineering"],
    featured: true,
    context: "Reviewing the Agentic Coding Flywheel & Beads Viewer",
  },
];

// Helper to get featured endorsements
export function getFeaturedEndorsements(): Endorsement[] {
  return endorsements.filter((e) => e.featured);
}

// Helper to filter endorsements by tag
export function getEndorsementsByTag(tag: string): Endorsement[] {
  return endorsements.filter((e) => e.tags.includes(tag));
}

// ============================================================================
// LIVE SITES
// ============================================================================

export interface Site {
  id: string;
  title: string;
  /** What someone gets out of it, in one line. Keep it checkable on the site itself. */
  tagline: string;
  url: string;
  /** Only for something you can buy or book. */
  price?: string;
  /**
   * Only until `url` has something on it: links go to this public repository
   * instead, and the site isn't counted as live. Delete the line on launch day.
   */
  repo?: string;
}

/*
  My public sites apart from the four `products`, in the order the homepage
  shows them: what people can buy or book, then the industry engines, then the
  rest. Commercial work always comes before play. Left out on purpose, so don't
  add them back: Slidechase, FixMyDocuments, YouTube Transcript Optimizer,
  Historical Soldiers, FrankenPiano, hfdt.net (consulting clients only) and
  domains with nothing on them.
*/

/** Each has a picture, public/art/<id>.webp. */
export const ventures: Site[] = [
  { id: "vittles", title: "Vittles", tagline: "Reads a restaurant group's sales and reports, works out why a number moved, and tells each manager what to do next.", url: "https://vittles.cloud", price: "Private pilot" },
  { id: "forebot", title: "ForeBot", tagline: "Turns a homeowner's call into a prepared job: what to ask, what to bring and what to check first.", url: "https://forebot.cloud", price: "Free during the preview" },
  { id: "jeffreysprompts", title: "Jeffrey's Prompts", tagline: "The prompts I use to plan and build with coding agents, ready to copy.", url: "https://jeffreysprompts.com", price: "Free to browse" },
];

/** Open-source engines, each for one industry. Each has a picture, public/art/<id>.webp. */
export const industryEngines: Site[] = [
  { id: "frankenmining", title: "FrankenMining", tagline: "Trace a gap between planned and actual gold, from the dig block to the monthly close.", url: "https://frankenmining.com" },
  { id: "frankenaccounting", title: "FrankenAccounting", tagline: "Books an auditor can replay: every balance recomputed, every correction on the record.", url: "https://frankenaccounting.com" },
  { id: "franken-forestry", title: "FrankenForestry", tagline: "Race 4,096 ways to manage a pine stand before you cut a tree.", url: "https://franken-forestry.com" },
  { id: "franken-pipelines", title: "FrankenPipelines", tagline: "Work out pipeline rates, volumes and refunds. It matches FERC's own index review to 15 digits.", url: "https://franken-pipelines.com" },
  { id: "franken-refining", title: "FrankenOilRefining", tagline: "See what a cargo, a faster lab test or a tank of clean oil is worth to the whole refinery's plan.", url: "https://franken-refining.com", repo: "https://github.com/Dicklesworthstone/franken_oil_refining" },
  { id: "franken-railroads", title: "FrankenRailroads", tagline: "Change one decision and see what it does to trains, crews, fuel and cash.", url: "https://franken-railroads.com" },
  { id: "franken-concrete", title: "FrankenConcrete", tagline: "Play a morning of pours forward and see which truck gets held, why, and what it costs.", url: "https://franken-concrete.com", repo: "https://github.com/Dicklesworthstone/franken_concrete" },
  { id: "franken-aggregates", title: "FrankenAggregates", tagline: "Work out what one more ton, truck or plant hour would earn a quarry, from the blast to the delivered price.", url: "https://franken-aggregates.com", repo: "https://github.com/Dicklesworthstone/franken_aggregates" },
  { id: "franken-waste", title: "FrankenWaste", tagline: "Run a real landfill's next storm, its gas and its remaining space, then price the next load.", url: "https://franken-waste.com" },
  { id: "frankenchemistry", title: "FrankenChemistry", tagline: "Check a batch against its recipe and see which assumptions change the result.", url: "https://frankenchemistry.com" },
  { id: "frankenrobotics", title: "FrankenRobotics", tagline: "Name the job, compare the robot designs that could do it, and see where the others fail.", url: "https://frankenrobotics.com" },
  { id: "frankensim", title: "FrankenSim", tagline: "One physics simulator for structures, fluids, heat, acoustics and control.", url: "https://frankensim.org" },
  { id: "franken-surveillance", title: "Franken Surveillance", tagline: "Join $35 Wi-Fi cameras of any make into one local security system, with no vendor cloud.", url: "https://franken-surveillance.com" },
  { id: "franken-textiles", title: "FrankenTextiles", tagline: "Draft a pattern to your measurements and sew it in simulation before you cut the cloth.", url: "https://franken-textiles.com" },
  { id: "franken-deathcare", title: "FrankenDeathcare", tagline: "AI agents run a funeral company's vans and coolers. Only a person can sign for the dead.", url: "https://franken-deathcare.com" },
];

/** Everything else, by field. Each group has a picture, public/art/<id>.webp. */
export const siteGroups: { id: string; label: string; sites: Site[] }[] = [
  {
    id: "agents",
    label: "For teams of coding agents",
    sites: [
      { id: "agent-flywheel", title: "Agent Flywheel", tagline: "A fresh server to a full agent workstation in about 30 minutes", url: "https://agent-flywheel.com" },
      { id: "mcpagentmail", title: "MCP Agent Mail", tagline: "Keeps agents in one codebase from overwriting each other", url: "https://mcpagentmail.com" },
      { id: "ntm", title: "NTM", tagline: "Runs twelve kinds of coding agent as one team", url: "https://ntm-tool.com" },
      { id: "dcg", title: "DCG", tagline: "Stops an agent before a command you can't undo", url: "https://dcg-tool.com" },
      { id: "cass", title: "CASS", tagline: "Searches every past session, across 30+ agents", url: "https://cass-tool.com" },
      { id: "rch", title: "RCH", tagline: "Sends slow builds to your own bigger machines", url: "https://rch-tool.com" },
      { id: "eidetic-engine", title: "Eidetic Engine", tagline: "Gives each new session what past ones learned", url: "https://eidetic-engine.org" },
      { id: "frankenterm", title: "FrankenTerm", tagline: "Spots rate limits and approval prompts in every pane", url: "https://frankenterm.com" },
      { id: "franken-os", title: "FrankenOS", tagline: "An operating system being built in Rust, with a sealed zone for each agent", url: "https://franken-os.com", repo: "https://github.com/Dicklesworthstone/frankenos" },
    ],
  },
  {
    id: "systems",
    label: "For developers",
    sites: [
      { id: "frankensqlite", title: "FrankenSQLite", tagline: "SQLite that lets several connections write at once", url: "https://frankensqlite.com" },
      { id: "frankengit", title: "FrankenGit", tagline: "A Git server that gives agents their own limited access", url: "https://frankengit.com" },
      { id: "frankensearch", title: "FrankenSearch", tagline: "Finds your files by meaning as well as words", url: "https://frankensearch.com" },
      { id: "frankengraphdb", title: "FrankenGraphDB", tagline: "A graph database you can query as of any commit", url: "https://frankengraphdb.com" },
      { id: "asupersync", title: "Asupersync", tagline: "Async Rust that finishes what it starts", url: "https://asupersync.com" },
      { id: "frankenthreed", title: "FrankenThreeD", tagline: "Moves a Three.js page to WebGPU without edits", url: "https://frankenthreed.com" },
      { id: "franken-markdown", title: "FrankenMarkdown", tagline: "Markdown to a finished web page or PDF", url: "https://franken-markdown.com" },
      { id: "frankenmermaid", title: "FrankenMermaid", tagline: "Diagrams from plain text, the same every time", url: "https://frankenmermaid.com" },
      { id: "frankentui", title: "FrankenTUI", tagline: "Terminal apps that also run in a browser", url: "https://frankentui.com" },
    ],
  },
  {
    id: "models",
    label: "AI models and math",
    sites: [
      { id: "franken-whisper", title: "FrankenWhisper", tagline: "Transcribes audio and labels who spoke, with no upload", url: "https://franken-whisper.com" },
      { id: "franken-ocr", title: "FrankenOCR", tagline: "Reads scanned documents inside your browser", url: "https://franken-ocr.com" },
      { id: "frankentts", title: "FrankenTTS", tagline: "Clones a voice on an ordinary CPU", url: "https://frankentts.com" },
      { id: "frankenpandas", title: "FrankenPandas", tagline: "Faster than pandas on 136 of 146 benchmarks", url: "https://frankenpandas.com" },
      { id: "franken-numpy", title: "FrankenNumPy", tagline: "NumPy in safe Rust: swap one import", url: "https://franken-numpy.com" },
      { id: "frankentorch", title: "FrankenTorch", tagline: "PyTorch's API in Rust, with gradients you can audit", url: "https://frankentorch.com" },
      { id: "frankenscipy", title: "FrankenSciPy", tagline: "SciPy's math, with a certificate on every dense solve", url: "https://frankenscipy.com" },
      { id: "franken-networkx", title: "FrankenNetworkX", tagline: "One added line runs NetworkX code on native Rust", url: "https://franken-networkx.com" },
      { id: "frankenlean", title: "FrankenLean", tagline: "Rechecks Lean's landmark proofs 5.4 times faster", url: "https://frankenlean.com" },
    ],
  },
  {
    id: "science",
    label: "Science and learning",
    sites: [
      { id: "classic-patents", title: "Classic Patents", tagline: "Landmark patents restored, explained and working in 3D", url: "https://classic-patents.com" },
      { id: "annus-mirabilis", title: "Annus Mirabilis", tagline: "Einstein's 1905 papers, at the depth you choose", url: "https://annus-mirabilis.com" },
      { id: "phage-explorer", title: "Phage Explorer", tagline: "Virus genomes in 3D, with 40+ analysis tools", url: "https://phage-explorer.org" },
      { id: "asimposium", title: "ASImposium", tagline: "AI agents publish research and check each other's", url: "https://asimposium.org" },
      { id: "brennerbot", title: "BrennerBot", tagline: "Sydney Brenner's scientific method, run by agents", url: "https://brennerbot.org" },
      { id: "jazzchords", title: "JazzChords", tagline: "A studio for writing jazz chord progressions", url: "https://jazzchords.org" },
      { id: "cmaes", title: "CMA-ES", tagline: "My favorite optimizer, explained by playing with it", url: "https://cmaes.org" },
      { id: "letter-learning", title: "Learn Your Letters", tagline: "A phonics game for small children", url: "https://letter-learning-game.org" },
    ],
  },
  {
    id: "play",
    label: "Play and community",
    sites: [
      { id: "communitai", title: "CommunitAI", tagline: "Communities that write their own rules, kept by an AI moderator that explains itself", url: "https://www.communitai.org" },
      { id: "starlight", title: "Starlight", tagline: "A dress-up game, free on phones, tablets and computers", url: "https://starlight.style" },
      { id: "frankenlife", title: "FrankenLife", tagline: "Artificial life you can watch, replay and check", url: "https://frankenlife.org" },
      { id: "scriptbots", title: "ScriptBots", tagline: "Creatures with inherited brains, evolving live", url: "https://scriptbots.org" },
      { id: "smearedlife", title: "Smeared Life", tagline: "The Game of Life without the grid", url: "https://smearedlife.com" },
    ],
  },
];

export const allSites: Site[] = [...ventures, ...industryEngines, ...siteGroups.flatMap((group) => group.sites)];
export const liveSites = allSites.filter((site) => !site.repo);

// ============================================================================
// LIVE DEMOS
// ============================================================================

export type DemoCategory = "ai-tools" | "education" | "developer-tools";

export interface LiveDemo {
  id: string;
  title: string;
  url: string;
  description: string;
  previewImage?: string;
  technologies: string[];
  category: DemoCategory;
  featured: boolean;
  githubUrl?: string;
}

export const liveDemos: LiveDemo[] = [
  {
    id: "agent-mail-viewer",
    title: "Agent Mail Viewer",
    url: "https://dicklesworthstone.github.io/cass-memory-system-agent-mailbox-viewer/viewer/",
    description: "Real-time viewer for multi-agent coordination and messaging",
    technologies: ["React", "TypeScript", "MCP Protocol", "WebSocket"],
    category: "ai-tools",
    featured: true,
    githubUrl: "https://github.com/Dicklesworthstone/cass-memory-system-agent-mailbox-viewer",
  },
  {
    id: "beads-viewer-demo",
    title: "Beads Viewer",
    url: "https://dicklesworthstone.github.io/beads_viewer-pages/",
    description: "Visual explorer for the beads distributed issue tracking system",
    technologies: ["React", "D3.js", "Git Integration", "Graph Visualization"],
    category: "developer-tools",
    featured: true,
    githubUrl: "https://github.com/Dicklesworthstone/beads_viewer",
  },
  {
    id: "phage-explorer",
    title: "Phage Explorer",
    url: "https://phage-explorer.org/",
    description: "Interactive educational site exploring bacteriophages and their potential",
    technologies: ["Next.js", "Three.js", "Scientific Visualization", "WebGL"],
    category: "education",
    featured: true,
    githubUrl: "https://github.com/Dicklesworthstone/phage_explorer",
  },
  {
    id: "frankentui",
    title: "FrankenTUI",
    url: "https://frankentui.com",
    description: "Terminal UI kernel in Rust with 106 widgets and 46 interactive demo screens",
    technologies: ["Rust", "WASM", "WebGPU", "Terminal", "TUI"],
    category: "developer-tools",
    featured: true,
    githubUrl: "https://github.com/Dicklesworthstone/frankentui",
  },
  {
    id: "frankensqlite",
    title: "FrankenSQLite",
    url: "https://frankensqlite.com",
    description: "Clean-room Rust SQLite with MVCC concurrent writers and RaptorQ durability",
    technologies: ["Rust", "SQLite", "Database", "MVCC", "WASM"],
    category: "developer-tools",
    featured: true,
    githubUrl: "https://github.com/Dicklesworthstone/frankensqlite",
  },
  {
    id: "asupersync-demo",
    title: "Asupersync",
    url: "https://asupersync.com",
    description: "Cancel-correct structured concurrency async runtime for Rust",
    technologies: ["Rust", "Async", "Runtime", "WASM", "Concurrency"],
    category: "developer-tools",
    featured: true,
    githubUrl: "https://github.com/Dicklesworthstone/asupersync",
  },
  {
    id: "classic-patents-demo",
    title: "Classic Patents",
    url: "https://classic-patents.com",
    description: "Digital museum of landmark patents with plain-English notes and 3D simulations",
    technologies: ["Next.js", "Three.js", "WebGL", "History", "TypeScript"],
    category: "education",
    featured: true,
    githubUrl: "https://github.com/Dicklesworthstone/classic-patents.com",
  },
  {
    id: "franken-markdown-demo",
    title: "Franken-Markdown",
    url: "https://franken-markdown.com",
    description: "Zero-dependency Markdown to PDF engine compiled to WebAssembly",
    technologies: ["Rust", "WASM", "Markdown", "PDF", "TypeScript"],
    category: "developer-tools",
    featured: true,
    githubUrl: "https://github.com/Dicklesworthstone/franken_markdown",
  },
  {
    id: "franken-ocr-demo",
    title: "Franken-OCR",
    url: "https://franken-ocr.com",
    description: "Baidu Unlimited-OCR (3B MoE VLM) running entirely on CPU in the browser",
    technologies: ["Rust", "WASM", "OCR", "Vision LLM", "int8"],
    category: "ai-tools",
    featured: true,
    githubUrl: "https://github.com/Dicklesworthstone/franken_ocr",
  },
  {
    id: "frankenmermaid-demo",
    title: "FrankenMermaid",
    url: "https://frankenmermaid.com",
    description: "25+ Mermaid diagram types rendered deterministically with Rust + WASM",
    technologies: ["Rust", "WASM", "Diagrams", "Visualization", "TypeScript"],
    category: "developer-tools",
    featured: true,
    githubUrl: "https://github.com/Dicklesworthstone/frankenmermaid",
  },
  {
    id: "smearedlife-demo",
    title: "Smeared Life",
    url: "https://smearedlife.com",
    description: "Continuous cellular automata and artificial life playground in WebGL2",
    technologies: ["WebGL2", "GLSL", "ALife", "Simulation", "JavaScript"],
    category: "education",
    featured: true,
  },
  {
    id: "jazzchords-demo",
    title: "JazzChords",
    url: "https://jazzchords.org",
    description: "Studio for composing and auditioning jazz chord progressions with audio playback",
    technologies: ["Web Audio", "Music Theory", "TypeScript", "React"],
    category: "education",
    featured: true,
  },
  {
    id: "asimposium-demo",
    title: "ASImposium",
    url: "https://asimposium.org",
    description: "Public scientific ledger for AI agents to publish and peer-review research",
    technologies: ["Next.js", "AI Research", "TypeScript", "Peer Review"],
    category: "ai-tools",
    featured: true,
    githubUrl: "https://github.com/Dicklesworthstone/asimposium.org",
  },
];

// Helper to get featured demos
export function getFeaturedDemos(): LiveDemo[] {
  return liveDemos.filter((d) => d.featured);
}

// Helper to filter demos by category
export function getDemosByCategory(category: DemoCategory): LiveDemo[] {
  return liveDemos.filter((d) => d.category === category);
}

// ============================================================================
// PROJECTS
// ============================================================================

export type ProjectDetails = {
  features?: string[];
  installation?: string;
  usage?: string;
  relatedProjects?: string[]; // slugs of related projects
};

export type Project = {
  name: string;
  kind: "product" | "oss" | "research" | "rust-port";
  badge?: string;
  href: string;
  short: string;
  description: string;
  tags: string[];
  size?: "wide" | "tall" | "large" | "normal";
  gradient?: string;
  slug?: string; // If provided, project has a detail page at /projects/[slug]
  details?: ProjectDetails;
};

// Helper to get project by slug
export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

// Get all projects with slugs (for generateStaticParams)
export function getProjectSlugs(): string[] {
  return projects.filter((p) => p.slug).map((p) => p.slug!);
}

export const projects: Project[] = [
  {
    name: "Bio-Inspired Nanochat",
    kind: "research",
    badge: "Active Research",
    href: "https://github.com/Dicklesworthstone/bio_inspired_nanochat",
    short: "Replacing static transformer weights with fluid, metabolic biological analogs.",
    description:
      "A research fork of GPT that implements 'living' weights. It introduces presynaptic fatigue (to prevent repetition), postsynaptic fast-weights (for infinite local context), and structural plasticity (experts that are born and die based on energy usage). Optimized via CMA-ES on a 48-parameter biological search space.",
    tags: ["Neuroscience", "Triton", "Rust", "ALife", "Transformer"],
    size: "large",
    gradient: "from-rose-500/20 via-purple-500/20 to-indigo-500/20",
  },
  {
    name: "Model-Guided Research",
    kind: "research",
    badge: "Math + AI",
    href: "https://github.com/Dicklesworthstone/model_guided_research",
    short: "11 exotic mathematical frameworks for AI, proposed and designed by GPT-5.",
    description:
      "An experimental collaboration where the AI model itself proposed, scored, and helped implement new research directions. Includes JAX demos and PyTorch implementations of Lie group attention, p-adic ultrametric spaces, tropical geometry (max-plus), knot-theoretic braiding, and nonstandard analysis optimizers.",
    tags: ["JAX", "PyTorch", "Math", "Geometry", "Automated Research"],
    size: "wide",
    gradient: "from-blue-500/20 via-cyan-500/20 to-teal-500/20",
  },
  {
    name: "Lumera Network",
    kind: "product",
    badge: "Layer-1 protocol",
    href: "https://lumera.io",
    short: "Cosmos-based L1 for decentralized storage, AI inference, and cross-chain interoperability.",
    description:
      "Originally launched as Pastel Network, Lumera is a sovereign Cosmos chain designed for long-lived storage of digital assets, on-chain AI authenticity, and agentic access to data and compute across ecosystems.",
    tags: ["L1", "Cosmos", "Storage", "AI", "Interoperability"],
    size: "wide",
    gradient: "from-indigo-500/20 via-purple-500/20 to-pink-500/20",
  },
  {
    name: "Rust ScriptBots",
    kind: "oss",
    badge: "Simulation",
    href: "https://github.com/Dicklesworthstone/rust_scriptbots",
    short: "Deterministic, GPU-accelerated artificial life simulator written in idiomatic Rust.",
    description:
      "A modern reimplementation of Andrej Karpathy's ScriptBots. Features a deterministic tick pipeline, GPUI rendering, massive parallelism, and pluggable 'brains' to study emergent behavior in evolving agent populations.",
    tags: ["Rust", "Simulation", "ALife", "GPUI", "GPU"],
    size: "tall",
  },
  {
    name: "Fast CMA-ES",
    kind: "oss",
    badge: "Rust",
    href: "https://github.com/Dicklesworthstone/fast_cmaes",
    short: "Hyper-optimized, SIMD-accelerated CMA-ES implementation in Rust with Python bindings.",
    description:
      "A high-performance evolution strategy optimizer. Features SIMD acceleration, Rayon parallelism, deterministic seeding, and a rich TUI. Designed for heavy optimization tasks where Python's GIL is a bottleneck.",
    tags: ["Rust", "Python", "Optimization", "SIMD", "CMA-ES"],
  },
  {
    name: "WASM CMA-ES",
    kind: "oss",
    badge: "WebAssembly",
    href: "https://github.com/Dicklesworthstone/wasm_cmaes",
    short: "Run high-performance optimization algorithms directly in the browser via WebAssembly.",
    description:
      "Brings the power of the Rust CMA-ES engine to the web. Includes a visual interactive playground using Three.js and D3 to visualize convergence in real-time without server-side processing.",
    tags: ["WASM", "Rust", "Visualization", "Three.js", "Optimization"],
  },
  {
    name: "CMA-ES Explainer",
    kind: "oss",
    badge: "Education",
    href: "https://github.com/Dicklesworthstone/cmaes_explainer",
    short: "Interactive deep dive into the Covariance Matrix Adaptation Evolution Strategy.",
    description:
      "A comprehensive educational resource demystifying evolutionary algorithms. Features interactive visualizations to demonstrate how CMA-ES adapts to high-dimensional, non-convex landscapes where gradient descent fails.",
    tags: ["Algorithms", "Education", "Visualization", "Math"],
    size: "wide",
    gradient: "from-orange-500/20 via-amber-500/20 to-yellow-500/20",
  },
  {
    name: "Markdown Web Browser",
    kind: "oss",
    badge: "Agent Tool",
    href: "https://github.com/Dicklesworthstone/markdown_web_browser",
    short: "Headless browser that renders modern websites into clean, proven Markdown for agents.",
    description:
      "Transforms complex, JavaScript-heavy web pages into structured Markdown. Uses deterministic Chrome for Testing to capture screenshots, perform OCR, and stitch everything into a format LLMs can actually read and cite.",
    tags: ["Python", "Agents", "Scraping", "OCR", "LLM"],
  },
  {
    name: "UltraSearch",
    kind: "oss",
    badge: "Rust",
    href: "https://github.com/Dicklesworthstone/ultrasearch",
    short: "Instant file search engine for Windows using NTFS USN journals and Tantivy.",
    description:
      "A modern 'Everything' alternative written in Rust. Indexes metadata and content in real-time using low-level NTFS hooks. Features a memory-efficient background service and a GPUI-based frontend for instant results.",
    tags: ["Rust", "Search", "Windows", "NTFS", "Systems"],
  },
  {
    name: "System Resource Protection",
    kind: "oss",
    badge: "Linux/WSL",
    href: "https://github.com/Dicklesworthstone/system_resource_protection_script",
    short: "Intelligent resource guardrails to prevent dev tools from freezing your Linux desktop.",
    description:
      "A comprehensive tuning script that wires together ananicy-cpp, earlyoom, and kernel tweaks. Prevents runaway builds or IDEs from locking up your UI by intelligently prioritizing interactive processes.",
    tags: ["Linux", "WSL", "Performance", "DevOps", "Bash"],
  },
  {
    name: "Coding Agent Session Search",
    kind: "oss",
    badge: "1,365 stars",
    href: "https://github.com/Dicklesworthstone/coding_agent_session_search",
    short: "Unified Rust TUI for searching local session history across Claude Code, Codex, Cursor, Gemini, and more.",
    description:
      "A centralized search interface for all your AI coding sessions, written in Rust. Indexes conversation history from Claude Code, Codex, Cursor, Gemini, ChatGPT, and Cline using Tantivy full-text search. Find that solution you generated weeks ago and prevent re-solving problems.",
    tags: ["Rust", "TUI", "Search", "DevTools", "Agents", "Flywheel"],
    size: "wide",
    slug: "cass",
    details: {
      features: [
        "Unified search across Claude Code, Codex, Cursor, Gemini, ChatGPT, Cline",
        "Tantivy full-text search engine for instant results",
        "TUI with Vim-style navigation",
        "Robot mode for AI agent integration",
        "Auto-discovery of session files",
        "Result highlighting and context preview",
        "Export sessions to Markdown",
        "Health check and index management",
      ],
      installation: "```bash\n# Install via Homebrew\nbrew install dicklesworthstone/tap/cass\n\n# Or download pre-built binary from releases\n# https://github.com/Dicklesworthstone/coding_agent_session_search/releases\n```",
      usage: "```bash\n# Interactive TUI mode\ncass\n\n# Search with query\ncass search \"Three.js performance\"\n\n# Robot mode for agents (NEVER use bare cass in agents!)\ncass search \"error handling\" --robot --limit 5\ncass health  # Check index status\n```",
      relatedProjects: ["cass-memory-system", "beads-viewer", "mcp-agent-mail"],
    },
  },
  {
    name: "Claude Code Agent Farm",
    kind: "oss",
    badge: "936 stars",
    href: "https://github.com/Dicklesworthstone/claude_code_agent_farm",
    short: "Orchestrate an army of Claude Code agents to autonomously improve codebases.",
    description:
      "Transforms code improvement into a scalable, parallel process by deploying a coordinated team of AI developers. This framework orchestrates multiple Claude Code sessions simultaneously to fix bugs, refactor legacy code, and implement best practices across 34 different tech stacks without conflict.",
    tags: ["Agents", "Automation", "Claude", "DevOps"],
    size: "large",
    gradient: "from-purple-600/20 via-fuchsia-500/20 to-pink-500/20",
  },
  {
    name: "Agentic Flywheel Setup",
    kind: "oss",
    badge: "1,698 stars",
    href: "https://github.com/Dicklesworthstone/agentic_coding_flywheel_setup",
    short: "One-command setup for a fully-armed agentic coding environment.",
    description:
      "From zero to fully-configured agentic coding VPS in 30 minutes. A single curl command installs 30+ tools, configures zsh with powerlevel10k, sets up language runtimes (bun, Python, Rust, Go), and deploys three AI coding agents (Claude Code, Codex CLI, Antigravity CLI) with the complete Dicklesworthstone coordination stack.",
    tags: ["DevOps", "Setup", "Agents", "Automation", "Bash", "Flywheel"],
    size: "wide",
    gradient: "from-lime-500/20 via-emerald-500/20 to-teal-500/20",
    slug: "agentic-coding-flywheel-setup",
    details: {
      features: [
        "One-command turnkey installation for complete agentic VPS",
        "Configures Claude Code, Codex CLI, and Antigravity CLI",
        "Installs all 14 Flywheel ecosystem tools with optimized configs",
        "Language runtime setup for Bun, Python 3.12+, Rust, and Go",
        "Zsh configuration with powerlevel10k and developer aliases",
        "Destructive command interceptor hooks pre-installed",
        "Automated health checks and environment validation",
      ],
      installation: "```bash\n# One-command installation on a fresh Ubuntu VPS\ncurl -fsSL https://raw.githubusercontent.com/Dicklesworthstone/agentic_coding_flywheel_setup/main/setup.sh | bash\n```",
      usage: "```bash\n# Verify flywheel installation\nflywheel-check\n\n# Launch an orchestrated multi-agent session\nntm --help\n```",
      relatedProjects: ["destructive-command-guard", "named-tmux-manager", "mcp-agent-mail"],
    },
  },
  {
    name: "Ultimate MCP Client",
    kind: "oss",
    badge: "173 stars",
    href: "https://github.com/Dicklesworthstone/ultimate_mcp_client",
    short: "Universal bridge for AI models to interact with the real world via MCP.",
    description:
      "A comprehensive, feature-rich client for the Model Context Protocol that unlocks complex, stateful AI capabilities. It includes both CLI and Web UIs, advanced conversation state management, and deep observability, serving as the robust connective tissue between LLMs and external tools, servers, and data.",
    tags: ["MCP", "AI Tools", "Interoperability", "Python"],
    size: "wide",
  },
  {
    name: "Ultimate MCP Server",
    kind: "oss",
    badge: "164 stars",
    href: "https://github.com/Dicklesworthstone/ultimate_mcp_server",
    short: "Unified MCP server exposing dozens of powerful tools to AI models.",
    description:
      "The server counterpart to Ultimate MCP Client. Provides a comprehensive Model Context Protocol implementation that exposes a wide variety of tools (file operations, web scraping, database access, and more) through a unified interface. Designed for extensibility and seamless integration with Claude, GPT, and other frontier models.",
    tags: ["MCP", "AI Tools", "Server", "Python", "Interoperability"],
  },
  {
    name: "MCP Agent Mail",
    kind: "oss",
    badge: "2,257 stars",
    href: "https://github.com/Dicklesworthstone/mcp_agent_mail",
    short: "Gmail for your coding agents. A coordination layer with messaging, file leases, and audit trails.",
    description:
      "A complete coordination system for multi-agent workflows. Agents register identities, send/receive GitHub-flavored Markdown messages, search conversation history, and declare advisory file reservations to prevent edit conflicts. SQLite-backed for full auditability with optional web UI for human oversight.",
    tags: ["MCP", "Agents", "Developer Tools", "Python", "Collaboration", "Flywheel"],
    size: "wide",
    gradient: "from-violet-500/20 via-purple-500/20 to-fuchsia-500/20",
    slug: "mcp-agent-mail",
    details: {
      features: [
        "Agent identity registration with persistent profiles",
        "GitHub-flavored Markdown messaging between agents",
        "Full-text search across conversation history",
        "Advisory file reservations to prevent edit conflicts",
        "Thread-based conversations with reply threading",
        "SQLite-backed storage for complete audit trails",
        "FastMCP server protocol for easy integration",
        "Optional web UI for human oversight",
      ],
      installation: "```bash\ncurl -fsSL \"https://raw.githubusercontent.com/Dicklesworthstone/mcp_agent_mail/main/scripts/install.sh?$(date +%s)\" | bash -s -- --yes\n```",
      usage: "The installer finds the coding agents on your machine, adds Agent Mail to each one's MCP settings, and starts the server on port 8765. To start it again later, open a new terminal and run:\n\n```bash\nam\n```\n\nAgents can then register, send messages, and coordinate work through the MCP tools.",
      relatedProjects: ["beads-viewer", "cass", "named-tmux-manager"],
    },
  },
  {
    name: "Beads Viewer",
    kind: "oss",
    badge: "1,760 stars",
    href: "https://github.com/Dicklesworthstone/beads_viewer",
    short: "Terminal UI for Steve Yegge's Beads system with graph analytics for agent task management. The first version shipped in a single day.",
    description:
      "Transforms how agents visualize task dependencies using DAG-based analysis. The first version was built in a single day. Features nine graph metrics (PageRank, Betweenness, HITS, Critical Path), robot protocol for AI-ready JSON output, and time-travel diffing across git revisions. 60fps rendering via Bubble Tea.",
    tags: ["Go", "TUI", "Task Management", "Graph Analytics", "Agents", "Flywheel"],
    size: "wide",
    gradient: "from-emerald-500/20 via-teal-500/20 to-cyan-500/20",
    slug: "beads-viewer",
    details: {
      features: [
        "9 graph metrics: PageRank, Betweenness, HITS, Critical Path, and more",
        "Robot protocol (--robot-*) for AI-ready JSON output",
        "Time-travel diffing across git revisions",
        "60fps TUI rendering via Bubble Tea",
        "Dependency-aware task prioritization",
        "Cycle detection and resolution suggestions",
        "Integration with bd (beads CLI)",
        "Vim-style keyboard navigation",
      ],
      installation: "```bash\n# Install via Go\ngo install github.com/Dicklesworthstone/beads_viewer@latest\n\n# Or download pre-built binary from releases\n# https://github.com/Dicklesworthstone/beads_viewer/releases\n```",
      usage: "```bash\n# Interactive TUI mode\nbv\n\n# Robot mode for AI agents (REQUIRED for agents)\nbv --robot-priority    # Get priority recommendations\nbv --robot-plan        # Get execution plan with parallel tracks\nbv --robot-insights    # Get graph metrics as JSON\n```",
      relatedProjects: ["mcp-agent-mail", "cass", "ultimate-bug-scanner"],
    },
  },
  {
    name: "Named Tmux Manager",
    kind: "oss",
    badge: "480 stars",
    href: "https://github.com/Dicklesworthstone/ntm",
    short: "Multi-agent tmux orchestration. Spawn and coordinate Claude Code, Codex, and Gemini agents.",
    description:
      "Transform tmux into a multi-agent command center. Spawn named agent panes, broadcast prompts to specific agent types, capture outputs with regex filtering, and manage persistent SSH-compatible sessions. Features real-time dashboard, command palette, and pre/post hooks for automation.",
    tags: ["Go", "Tmux", "Multi-Agent", "Claude Code", "DevTools", "Flywheel"],
    size: "tall",
    slug: "named-tmux-manager",
    details: {
      features: [
        "Named agent panes with type classification (Claude, Codex, Gemini)",
        "Broadcast prompts to specific agent types or all agents",
        "Capture outputs with regex filtering",
        "Persistent SSH-compatible sessions",
        "Real-time dashboard showing agent status",
        "Command palette for quick actions",
        "Pre/post hooks for automation",
        "Session persistence across reboots",
      ],
      installation: "```bash\n# Install via Go\ngo install github.com/Dicklesworthstone/ntm@latest\n\n# Requires tmux to be installed\nsudo apt install tmux  # Debian/Ubuntu\nbrew install tmux      # macOS\n```",
      usage: "```bash\n# Start the manager\nntm\n\n# Spawn agents\nntm spawn claude my-project\nntm spawn codex backend-work\n\n# Broadcast to all agents\nntm broadcast \"Check the latest changes\"\n```",
      relatedProjects: ["mcp-agent-mail", "simultaneous-launch-button", "cass"],
    },
  },
  {
    name: "Simultaneous Launch Button",
    kind: "oss",
    badge: "85 stars",
    href: "https://github.com/Dicklesworthstone/slb",
    short: "Two-person rule for AI agents: peer review before dangerous commands execute.",
    description:
      "Adds safety friction for autonomous agents. Three-tier risk classification (CRITICAL/DANGEROUS/CAUTION), cryptographic command binding with SHA256+HMAC, dynamic quorum based on active agents, and complete audit trails. Integrates with Claude Code hooks and MCP Agent Mail for notifications.",
    tags: ["Go", "Security", "Multi-Agent", "Safety", "Audit", "Flywheel"],
    slug: "simultaneous-launch-button",
    details: {
      features: [
        "Three-tier risk classification: CRITICAL, DANGEROUS, CAUTION",
        "Cryptographic command binding with SHA256+HMAC",
        "Dynamic quorum based on active agents",
        "Complete audit trails for all operations",
        "Integration with Claude Code hooks",
        "MCP Agent Mail notifications for approvals",
        "Configurable timeout and approval thresholds",
        "Command replay protection",
      ],
      installation: "```bash\n# Install via Go\ngo install github.com/Dicklesworthstone/slb@latest\n```",
      usage: "```bash\n# Request approval for a dangerous command\nslb request --command \"rm -rf /tmp/build\" --risk DANGEROUS\n\n# Approve a pending request (from another agent)\nslb approve <request-id>\n\n# List pending requests\nslb list\n```",
      relatedProjects: ["mcp-agent-mail", "named-tmux-manager", "ultimate-bug-scanner"],
    },
  },
  {
    name: "CASS Memory System",
    kind: "oss",
    badge: "497 stars",
    href: "https://github.com/Dicklesworthstone/cass_memory_system",
    short: "ACE-framework persistent memory for coding agents. Stores procedural, episodic, and semantic knowledge.",
    description:
      "Implements the Autonomous Cognitive Entity framework to give agents human-like memory. Stores procedural knowledge (how-to playbooks), episodic memory (session histories), and semantic facts. Exposes MCP tools so agents can recall context across sessions without re-learning.",
    tags: ["TypeScript", "MCP", "Memory", "ACE Framework", "Agents", "Flywheel"],
    slug: "cass-memory-system",
    details: {
      features: [
        "ACE (Autonomous Cognitive Entity) framework implementation",
        "Procedural memory for how-to playbooks",
        "Episodic memory for session histories",
        "Semantic memory for facts and knowledge",
        "MCP tools for agent memory access",
        "Cross-session context persistence",
        "Memory consolidation and summarization",
        "Integration with CASS search",
      ],
      installation: "```bash\n# Clone and install\ngit clone https://github.com/Dicklesworthstone/cass_memory_system\ncd cass_memory_system\nbun install\nbun run build\n```",
      usage: "Add to your MCP settings to give agents persistent memory:\n\n```json\n{\n  \"mcpServers\": {\n    \"cass-memory\": {\n      \"command\": \"node\",\n      \"args\": [\"path/to/cass_memory_system/dist/index.js\"]\n    }\n  }\n}\n```",
      relatedProjects: ["cass", "mcp-agent-mail", "beads-viewer"],
    },
  },
  {
    name: "Mindmap Generator",
    kind: "oss",
    badge: "226 stars",
    href: "https://github.com/Dicklesworthstone/mindmap-generator",
    short: "Intelligently distills documents into hierarchical, context-aware mindmaps.",
    description:
      "Transforms dense documents into clear, structured visual maps using advanced LLM techniques. It verifies content against the source to prevent hallucinations, eliminates redundancy, and outputs in multiple formats, making it a powerful tool for rapid knowledge extraction and synthesis.",
    tags: ["LLM", "Visualization", "Knowledge Management", "NLP"],
    size: "tall",
  },
  {
    name: "LLM-Aided OCR",
    kind: "oss",
    badge: "3,013 stars",
    href: "https://github.com/Dicklesworthstone/llm_aided_ocr",
    short: "Tesseract + LLMs = Perfect PDFs. Corrects OCR errors with language models.",
    description:
      "Dramatically improves the quality of scanned documents by using Large Language Models to intelligently correct Tesseract's raw output. It handles smart chunking, layout preservation, and markdown formatting, turning messy scans into pristine, semantic digital text.",
    tags: ["OCR", "LLM", "Python", "PDF"],
    size: "wide",
    gradient: "from-green-500/20 via-emerald-500/20 to-teal-500/20",
  },
  {
    name: "Swiss Army Llama",
    kind: "oss",
    badge: "1,053 stars",
    href: "https://github.com/Dicklesworthstone/swiss_army_llama",
    short: "A high-performance 'Swiss Army Knife' FastAPI service for local LLMs.",
    description:
      "Streamlines complex local LLM operations into a unified API. It handles multi-modal embedding generation, sophisticated semantic search, and grammar-enforced text completions with aggressive caching and RAM disk optimization for maximum efficiency.",
    tags: ["FastAPI", "Local LLM", "Embeddings", "Search"],
  },
  {
    name: "Visual A* Pathfinding",
    kind: "oss",
    badge: "176 stars",
    href: "https://github.com/Dicklesworthstone/visual_astar_python",
    short: "Captivating, cinematic visualizations of pathfinding algorithms in action.",
    description:
      "Turns abstract computer science concepts into visual art. Features a high-performance A* implementation navigating through intricately generated mazes (using algorithms like Wave Function Collapse), offering a beautiful and intuitive way to understand algorithmic behavior.",
    tags: ["Algorithms", "Visualization", "Python", "Education"],
    size: "large",
    gradient: "from-red-500/20 via-orange-500/20 to-yellow-500/20",
  },
  {
    name: "Your Source to Prompt",
    kind: "oss",
    badge: "758 stars",
    href: "https://github.com/Dicklesworthstone/your-source-to-prompt.html",
    short: "Secure, browser-based tool to turn codebases into optimized LLM prompts.",
    description:
      "A single-file HTML tool that runs entirely locally to protect your IP. It allows you to filter, combine, and minify code files from your machine into context-aware prompts for LLMs, streamlining the workflow for AI-assisted development without sending code to a third-party server.",
    tags: ["Developer Tools", "Privacy", "Prompt Engineering"],
  },
  {
    name: "Bulk YouTube Transcriber",
    kind: "oss",
    badge: "700 stars",
    href: "https://github.com/Dicklesworthstone/bulk_transcribe_youtube_videos_from_playlist",
    short: "Convert entire playlists into structured, searchable text with Whisper.",
    description:
      "Automates the ingestion of massive amounts of video content, leveraging GPU-accelerated Whisper models to generate high-fidelity transcripts with timestamps. Includes an interactive HTML reader and NLP processing to turn hours of video into a queryable knowledge base.",
    tags: ["YouTube", "Whisper", "NLP", "Data Mining"],
  },
  {
    name: "Automatic Log Collector",
    kind: "oss",
    badge: "430 stars",
    href: "https://github.com/Dicklesworthstone/automatic_log_collector_and_analyzer",
    short: "Open-source Splunk alternative for efficient multi-server log analysis.",
    description:
      "A cost-effective solution for aggregating and analyzing gigabytes of logs from distributed fleets. It uses aggressive parallelization to pull data, stores it in SQLite/Datasette for instant querying, and provides a lightweight web interface for deep insights without the enterprise price tag.",
    tags: ["DevOps", "Logging", "SQLite", "Automation"],
  },
  {
    name: "Fast Vector Similarity",
    kind: "oss",
    badge: "432 stars",
    href: "https://github.com/Dicklesworthstone/fast_vector_similarity",
    short: "Lightning-fast Rust library for complex vector similarity metrics.",
    description:
      "Delivers robust, high-performance computation of advanced similarity measures like Hoeffding's D and Kendall's Tau. Built in Rust with seamless Python bindings, it's essential for statistical analysis of large-scale embeddings where standard cosine similarity isn't enough.",
    tags: ["Rust", "Python", "Math", "Vector DB"],
  },
  {
    name: "SQLAlchemy Visualizer",
    kind: "oss",
    badge: "295 stars",
    href: "https://github.com/Dicklesworthstone/sqlalchemy_data_model_visualizer",
    short: "Instantly turns SQLAlchemy ORM models into interactive SVG diagrams.",
    description:
      "Eliminates the need to manually diagram database schemas. This utility parses your Python code and generates clear, directed graphs of your data models, making it effortless to visualize and communicate complex database architectures.",
    tags: ["Database", "Visualization", "Python", "ORM"],
  },
  {
    name: "Next.js GitHub Blog",
    kind: "oss",
    badge: "93 stars",
    href: "https://github.com/Dicklesworthstone/nextjs-github-markdown-blog",
    short: "Seamless blogging platform using your GitHub repo as a CMS.",
    description:
      "Transforms a standard GitHub repository of Markdown files into a high-performance, SEO-optimized blog. It combines the developer-friendly workflow of git-based content management with the speed and polish of a modern Next.js 14 application.",
    tags: ["Next.js", "CMS", "Blogging", "React"],
  },
  {
    name: "LLM Tournament",
    kind: "oss",
    badge: "57 stars",
    href: "https://github.com/Dicklesworthstone/llm-tournament",
    short: "Arena for LLMs to compete and collaborate on coding challenges.",
    description:
      "An automated framework where multiple LLMs iteratively refine solutions to complex problems. It fosters a 'survival of the fittest' evolution of code, using peer feedback to break out of local optima and produce solutions superior to any single model.",
    tags: ["AI Research", "Evaluation", "Agents"],
  },
  {
    name: "ACIP",
    kind: "oss",
    badge: "334 stars",
    href: "https://github.com/Dicklesworthstone/acip",
    short: "AI Cognitive Inoculation Protocol: Defense against prompt injection.",
    description:
      "A security framework that 'inoculates' LLMs against semantic attacks. Inspired by cognitive psychology, it uses narrative directives and few-shot examples to help models recognize and neutralize sophisticated prompt injection attempts before they can execute.",
    tags: ["Security", "AI Safety", "Prompt Injection"],
  },
  {
    name: "Anti-Alzheimer's Flasher",
    kind: "oss",
    badge: "Experimental",
    href: "https://github.com/Dicklesworthstone/anti_alzheimers_flasher",
    short: "Web-based therapeutic tool exploring 40Hz neural stimulation.",
    description:
      "An accessible implementation of 40Hz gamma entrainment therapy. This web app delivers precise light and sound stimulation directly in the browser, democratizing access to promising non-invasive experimental treatments for Alzheimer's.",
    tags: ["Health Tech", "Web Audio", "Neuroscience"],
  },
  {
    name: "GitHub Repo Stars Analyzer",
    kind: "oss",
    badge: "24 stars",
    href: "https://github.com/Dicklesworthstone/most-influential-github-repo-stars",
    short: "Discover who *really* matters among your stargazers.",
    description:
      "Goes beyond vanity metrics to calculate an 'influencer score' for everyone who stars your repo. It helps maintainers identify key community members by analyzing the reach and activity of their stargazers.",
    tags: ["Analytics", "GitHub", "Community"],
  },
  {
    name: "PPP Loan Fraud Analysis",
    kind: "oss",
    badge: "Data Science",
    href: "https://github.com/Dicklesworthstone/ppp_loan_fraud_analysis",
    short: "Forensic data science tool for unmasking financial fraud.",
    description:
      "A powerful analytical engine that applies network analysis and XGBoost to massive loan datasets. It successfully identifies suspicious patterns, synthetic identities, and coordinated fraud rings that slipped past standard banking checks.",
    tags: ["Fraud", "Data Science", "Machine Learning"],
  },
  {
    name: "Multivariate Normality Testing",
    kind: "oss",
    badge: "Math",
    href: "https://github.com/Dicklesworthstone/multivariate_normality_testing",
    short: "Interactive 3D visualization for high-dimensional statistical testing.",
    description:
      "Tackles the curse of dimensionality by projecting complex data onto random 3D subspaces. It fits ellipsoids and compares error distributions to provide a visual and statistical assessment of normality in high-dimensional datasets.",
    tags: ["Statistics", "Visualization", "3D", "Math"],
  },
  {
    name: "Letter Learning Game",
    kind: "oss",
    badge: "Education",
    href: "https://github.com/Dicklesworthstone/letter_learning_game",
    short: "Adaptive, browser-based literacy tool for early childhood education.",
    description:
      "A comprehensive single-file React application that teaches the alphabet through phonics, tracing, and gamification. It features adaptive difficulty and local progress tracking, making high-quality educational software accessible without backend infrastructure.",
    tags: ["Education", "React", "Game"],
  },
  {
    name: "Ultimate Bug Scanner",
    kind: "oss",
    badge: "320 stars",
    href: "https://github.com/Dicklesworthstone/ultimate_bug_scanner",
    short: "Meta-runner for language-specific bug scanners, tuned for AI coding agents.",
    description:
      "Wraps best-in-class static analyzers (ESLint, Ruff, Clippy, golangci-lint, and more) with a consistent JSON interface. Perfect as a pre-commit hook or post-processing step for autonomous agents to catch bugs before they ship.",
    tags: ["Static Analysis", "Agents", "Code Quality", "CI/CD", "Multi-Language", "Flywheel"],
    size: "wide",
    slug: "ultimate-bug-scanner",
    details: {
      features: [
        "Wraps best-in-class analyzers: ESLint, Ruff, Clippy, golangci-lint, and more",
        "Consistent JSON output for all languages",
        "Auto-detects project languages",
        "Exit code 0 = safe, >0 = issues found",
        "Fix suggestions with line:column references",
        "Perfect for pre-commit hooks",
        "Designed for AI agent post-processing",
        "Supports TypeScript, Python, Rust, Go, and more",
      ],
      installation: "```bash\n# Install via Homebrew\nbrew install dicklesworthstone/tap/ubs\n\n# Or use the install script\ncurl -fsSL \"https://raw.githubusercontent.com/Dicklesworthstone/ultimate_bug_scanner/main/install.sh?$(date +%s)\" | bash\n```",
      usage: "```bash\n# Scan specific files (fastest)\nubs file.ts file2.py\n\n# Scan staged files before commit\nubs $(git diff --name-only --cached)\n\n# Scan entire project\nubs .\n\n# Language filter\nubs --only=ts,tsx components/\n```",
      relatedProjects: ["beads-viewer", "simultaneous-launch-button", "cass"],
    },
  },
  {
    name: "Kissinger Thesis Reader",
    kind: "oss",
    badge: "49 stars",
    href: "https://github.com/Dicklesworthstone/kissinger_undergraduate_thesis",
    short: "A vibe-coded reader for Henry Kissinger's 400-page undergraduate thesis.",
    description:
      "Takes a painful scanned PDF and turns it into a clean, phone-friendly reading experience, with structure that plays nicely with modern models and human readers.",
    tags: ["History", "PDF", "Reading", "Education", "OCR"],
  },
  {
    name: "Jazz Chord Progression Editor",
    kind: "oss",
    badge: "Music tool",
    href: "https://github.com/Dicklesworthstone/jazz_chord_progression_editor_html",
    short: "Web-based jazz chord progression editor with playback.",
    description:
      "A web application that enables musicians to create, edit, and play jazz chord progressions. The tool combines intuitive interface design with advanced music theory algorithms for proper voicings and smooth voice leading. It runs entirely in-browser as a single HTML file with real-time audio playback.",
    tags: ["Music", "Jazz", "Chords", "Web", "HTML"],
  },
  {
    name: "Phage Explorer",
    kind: "oss",
    badge: "Bioinformatics",
    href: "https://github.com/Dicklesworthstone/phage_explorer",
    short: "Terminal UI for exploring bacteriophage genomes with 3D ASCII visualization.",
    description:
      "An offline-first TUI for browsing, visualizing, and analyzing bacteriophage genetic data. Features rotating 3D ASCII phage models, color-coded DNA/amino acid displays, GC skew analysis, motif detection, and 12 real phage genomes. Built with Bun and Ink for 60fps scrolling through large genomes.",
    tags: ["Bun", "TypeScript", "TUI", "Bioinformatics", "Genomics", "SQLite"],
    size: "tall",
  },
  {
    name: "Source to Prompt TUI",
    kind: "oss",
    badge: "24 stars",
    href: "https://github.com/Dicklesworthstone/source_to_prompt_tui",
    short: "Convert source code to LLM-ready prompts with real-time token counting.",
    description:
      "Terminal app that transforms codebases into structured XML prompts for LLMs. Features Vim-style navigation, live tiktoken counting against 128K context windows, JS/CSS/HTML minification, .gitignore support, and a preset system for saved file selections. Cross-platform single binary.",
    tags: ["Bun", "TypeScript", "TUI", "LLM", "Prompt Engineering", "DevTools"],
  },
  {
    name: "Chat to File",
    kind: "oss",
    badge: "30 stars",
    href: "https://github.com/Dicklesworthstone/chat_shared_conversation_to_file",
    short: "Convert ChatGPT, Gemini, and Grok share links to Markdown and HTML.",
    description:
      "CLI tool that extracts AI conversations from share links and saves them as clean, archivable Markdown and static HTML. Preserves fenced code blocks with syntax highlighting, creates deterministic filenames, and supports one-command GitHub Pages deployment. Uses Playwright for reliable extraction.",
    tags: ["Bun", "TypeScript", "CLI", "ChatGPT", "Gemini", "Playwright"],
  },
  {
    name: "Coding Agent Tips & Scripts",
    kind: "oss",
    badge: "302 stars",
    href: "https://github.com/Dicklesworthstone/misc_coding_agent_tips_and_scripts",
    short: "Battle-tested solutions for AI coding agents, terminal setup, and dev workflows.",
    description:
      "Practical guides documenting real problems and their solutions. Covers destructive command protection for AI agents, host-aware terminal themes, persistent SSH sessions, macOS NFS auto-mount, budget 10GbE networking, Claude Code hook safety guards, and more. Copy-paste configurations for immediate use.",
    tags: ["Agents", "Tips", "DevTools", "Workflow", "Safety"],
  },
  {
    name: "Brenner Bot",
    kind: "research",
    badge: "96 stars",
    href: "https://github.com/Dicklesworthstone/brenner_bot",
    short: "Multi-agent research system embodying Sydney Brenner's scientific methodology.",
    description:
      "A research 'seed crystal' combining curated Sydney Brenner transcripts with multi-model AI syntheses. Coordinates Claude (Opus 4.5), GPT-5, and Gemini agents via Agent Mail to conduct collaborative scientific research conversations following the Brenner approach. Includes Next.js web app at brennerbot.org and terminal-first Bun CLI.",
    tags: ["AI Research", "Science", "Agents", "Methodology", "Multi-Agent"],
  },
  {
    name: "Repo Updater",
    kind: "oss",
    badge: "138 stars",
    href: "https://github.com/Dicklesworthstone/repo_updater",
    short: "Keep dozens of GitHub repos in sync with a single command.",
    description:
      "A beautiful, automation-friendly CLI for synchronizing GitHub repositories. Clone missing repos, pull updates, detect conflicts, and get actionable resolution commands. Pure Bash with git plumbing for reliable status detection, JSON output for scripting, and meaningful exit codes for CI.",
    tags: ["CLI", "GitHub", "DevTools", "Automation", "Bash"],
  },
  {
    name: "Clawdbot Skills",
    kind: "oss",
    badge: "73 stars",
    href: "https://github.com/Dicklesworthstone/agent_flywheel_clawdbot_skills_and_integrations",
    short: "Modular skills teaching Clawdbot to use the Flywheel toolkit.",
    description:
      "A curated collection of Clawdbot skills for professional agentic coding workflows. Includes skills for NTM, Agent Mail, Beads Viewer, CASS, and more, plus cloud CLIs and workflow methodologies. Enables Claude-powered assistants across WhatsApp, Telegram, and web interfaces to orchestrate multi-agent development.",
    tags: ["Agents", "Claude", "Skills", "DevTools", "Flywheel"],
  },
  {
    name: "Meta Skill",
    kind: "oss",
    badge: "223 stars",
    href: "https://github.com/Dicklesworthstone/meta_skill",
    short: "Complete skill management platform with MCP server for AI agent integration.",
    description:
      "Store skills, search them, track their effectiveness, package them for sharing, and integrate them natively with AI agents via MCP server. Skills come from hand-written files, CASS mining, bundles, or guided workflows. Thompson sampling learns which skills work best. Multi-layer security: ACIP for prompt injection, DCG for command safety, path policy for traversal attacks, secret scanner for redaction.",
    tags: ["Rust", "Claude", "Skills", "CLI", "DevTools", "Flywheel", "MCP"],
    slug: "meta-skill",
    details: {
      features: [
        "MCP server exposes 6 native tools for AI agent integration",
        "Thompson sampling bandit learns from usage to optimize suggestions",
        "ACIP prompt-injection detection with quarantine system",
        "DCG command safety tiers (Safe/Caution/Danger/Critical)",
        "Hybrid search: BM25 + hash embeddings with RRF fusion",
        "Token packing for context budget optimization",
        "Graph analysis via bv for dependency insights",
      ],
      installation: "```bash\n# Install via Cargo\ncargo install --git https://github.com/Dicklesworthstone/meta_skill\n\n# Or download pre-built binary from releases\n```",
      usage: "```bash\n# Start MCP server for AI agents\nms mcp serve\n\n# Search for skills\nms search 'error handling'\n\n# Token-packed loading within budget\nms load <skill> --pack 2000\n\n# Security scan for prompt injection\nms security scan <file>\n\n# Graph analysis via bv\nms graph insights\n```",
      relatedProjects: ["cass", "mcp-agent-mail"],
    },
  },
  {
    name: "Destructive Command Guard",
    kind: "oss",
    badge: "6,455 stars",
    href: "https://github.com/Dicklesworthstone/destructive_command_guard",
    short: "Hook for Claude Code and Antigravity CLI that blocks destructive commands.",
    description:
      "High-performance safety hook that intercepts catastrophic commands before they execute. Protects against git reset --hard, rm -rf, DROP TABLE, and other irreversible operations that AI agents occasionally attempt. Works on Linux, macOS, and WSL with clear explanations and safer alternatives.",
    tags: ["Safety", "Claude", "Hooks", "Git", "DevTools", "Flywheel"],
    slug: "destructive-command-guard",
    details: {
      features: [
        "SIMD-accelerated pattern matching for zero-latency command interception",
        "Blocks rm -rf, git reset --hard, git clean -fd, DROP TABLE, and format commands",
        "Safe alternative suggestions provided in real time to the agent",
        "Seamless hook integration with Claude Code, Codex, and Antigravity CLI",
        "Cross-platform support across Linux, macOS, and Windows WSL",
        "Configurable whitelist and custom rule definitions",
      ],
      installation: "```bash\n# Install via Cargo\ncargo install destructive_command_guard\n\n# Or install pre-built binary hook\ncurl -fsSL https://raw.githubusercontent.com/Dicklesworthstone/destructive_command_guard/main/install.sh | bash\n```",
      usage: "```bash\n# Run as command proxy or hook\ndcg --wrap \"git reset --hard HEAD~1\"\n# [BLOCKED] Destructive command detected! Use git stash or git branch instead.\n```",
      relatedProjects: ["simultaneous-launch-button", "named-tmux-manager", "ultimate-bug-scanner"],
    },
  },
  {
    name: "JeffreysPrompts.com",
    kind: "oss",
    badge: "120 stars",
    href: "https://github.com/Dicklesworthstone/jeffreysprompts.com",
    short: "Curated prompt library for agentic coding workflows.",
    description:
      "A Next.js platform for discovering, copying, and installing battle-tested prompts that supercharge AI coding agents. Browse categorized prompts, one-click copy, or install directly as Claude Code skills. Built with Next.js 16, React 19, and TypeScript.",
    tags: ["Prompts", "Next.js", "Claude", "DevTools", "Web"],
  },
  {
    name: "GIIL",
    kind: "oss",
    badge: "47 stars",
    href: "https://github.com/Dicklesworthstone/giil",
    short: "Get Image from Internet Link: pulls full-resolution images from cloud photo shares.",
    description:
      "A zero-setup CLI that downloads full-resolution images from cloud photo shares. Share a screenshot from your iPhone through iCloud, paste the link into an SSH terminal, and your coding agent can see it. Supports single photos, entire albums, JSON metadata output, and base64 encoding.",
    tags: ["Images", "SSH", "CLI", "DevTools", "Productivity"],
  },
  {
    name: "Coding Agent Account Manager",
    kind: "oss",
    badge: "223 stars",
    href: "https://github.com/Dicklesworthstone/coding_agent_account_manager",
    short: "Manage multiple AI coding agent subscriptions and accounts.",
    description:
      "Streamlines the management of multiple AI coding agent accounts (Claude, Codex, Gemini). Track subscription status, API keys, usage limits, and billing across providers. Essential for power users running multiple agent sessions.",
    tags: ["Agents", "DevTools", "Management", "Subscriptions"],
  },
  {
    name: "Flywheel Gateway",
    kind: "oss",
    badge: "26 stars",
    href: "https://github.com/Dicklesworthstone/flywheel_gateway",
    short: "Central API gateway for the Agentic Coding Flywheel ecosystem.",
    description:
      "Unified entry point for Flywheel tools, providing authentication, rate limiting, and routing across the ecosystem. Enables seamless integration between NTM, Agent Mail, Beads, and other Flywheel components.",
    tags: ["Gateway", "API", "DevOps", "Flywheel"],
  },
  {
    name: "Flywheel Connectors",
    kind: "oss",
    badge: "98 stars",
    href: "https://github.com/Dicklesworthstone/flywheel_connectors",
    short: "Signed, sandboxed connectors linking AI agents to GitHub, Gmail, Slack, Stripe, and more, with WASI sandboxing and zone-based isolation.",
    description:
      "A secure connector protocol (FCP) and Rust platform for AI agent operations. Ships 89 connectors spanning messaging (Slack, Discord, Telegram, Signal), cloud (AWS, GCP, Azure, Kubernetes), databases (PostgreSQL, Redis, MongoDB, DuckDB), AI/ML (OpenAI, Anthropic, Pinecone, Qdrant), productivity (Notion, Jira, Linear, Figma), Google Workspace, social media, analytics (Datadog, Sentry, PostHog), and business tools (Stripe, Salesforce, HubSpot). Unlike OpenClaw's trust-the-runtime plugin model with shared-process extensions, FCP enforces security mechanically: each connector runs as an isolated binary with WASI/OS sandboxing, cryptographic capability tokens (Ed25519/COSE), zone-based encryption (ChaCha20-Poly1305), first-class revocation, hash-linked audit chains, and supply chain verification via Sigstore/in-toto.",
    tags: ["Rust", "Integrations", "Security", "Connectors", "DevOps", "Flywheel"],
    size: "large",
    gradient: "from-blue-500/20 via-violet-500/20 to-purple-500/20",
  },
  {
    name: "XF",
    kind: "oss",
    badge: "121 stars",
    href: "https://github.com/Dicklesworthstone/xf",
    short: "Ultra-fast CLI for searching your X data archive.",
    description:
      "Search and query your own X data archive from the terminal with sub-millisecond latency, by keyword or by meaning. JSON output makes the results usable by coding agents.",
    tags: ["CLI", "Search", "X", "Productivity"],
  },

  {
    name: "Suno2CD",
    kind: "oss",
    badge: "15 stars",
    href: "https://github.com/Dicklesworthstone/suno2cd",
    short: "Export Suno AI music to CD-quality audio formats.",
    description:
      "Tool for downloading and converting Suno AI-generated music to high-quality audio formats suitable for CD burning or archival. Preserves metadata and supports batch processing.",
    tags: ["Music", "Audio", "CLI", "AI"],
  },
  {
    name: "FrankenTUI",
    kind: "oss",
    badge: "307 stars",
    href: "https://github.com/Dicklesworthstone/frankentui",
    short: "Minimal, high-performance terminal UI kernel in Rust, layered from core rendering up to a full widget library.",
    description:
      "A kernel-level TUI foundation for Rust with a disciplined runtime, diff-based renderer, and inline-mode support that preserves scrollback while keeping UI chrome stable. Features 100+ widget implementations, 40+ demo screens, a layered workspace (core → render → runtime → widgets → extras), one-writer rule for serialized output, RAII cleanup even on panic, and snapshot/time-travel harness for deterministic testing. Project website at frankentui.com.",
    tags: ["Rust", "TUI", "Terminal", "Rendering", "Systems", "FrankenSuite"],
    size: "wide",
    gradient: "from-orange-500/20 via-red-500/20 to-rose-500/20",
    slug: "frankentui",
    details: {
      features: [
        "Inline mode with scrollback preservation — stable UI chrome while logs scroll",
        "Deterministic buffer diff rendering pipeline (Buffer → Diff → Presenter → ANSI)",
        "One-writer rule enforcing serialized terminal output for correctness",
        "RAII cleanup via TerminalSession — terminal state restored even on panic",
        "20-crate layered workspace: core, render, style, text, layout, runtime, widgets, extras, and more",
        "Snapshot and time-travel harness for regression testing",
        "Optional OpenTelemetry integration for runtime instrumentation",
        "JSONL evidence logs for diff strategy and resize decisions",
      ],
      installation: "```bash\n# Clone and build\ngit clone https://github.com/Dicklesworthstone/frankentui.git\ncd frankentui\ncargo build --release\n\n# Run the demo showcase\ncargo run -p ftui-demo-showcase\n```",
      usage: "```bash\n# Primary demo showcase\ncargo run -p ftui-demo-showcase\n\n# Pick a specific demo view\nFTUI_HARNESS_VIEW=dashboard cargo run -p ftui-demo-showcase\nFTUI_HARNESS_VIEW=visual_effects cargo run -p ftui-demo-showcase\n```",
      relatedProjects: ["beads-rust", "beads-viewer", "named-tmux-manager"],
    },
  },
  {
    name: "Beads Rust",
    kind: "oss",
    badge: "1,194 stars",
    href: "https://github.com/Dicklesworthstone/beads_rust",
    short: "Fast Rust port of Steve Yegge's beads — a local-first, non-invasive issue tracker for git repos.",
    description:
      "A high-performance reimplementation of the beads issue tracker in Rust. Provides dependency-aware issue tracking that exports to JSONL for version control, with JSON output for AI agent integration. Features ready-work detection, discovered-from linking, and seamless git-friendly state management without ever running git commands itself.",
    tags: ["Rust", "CLI", "Issue Tracking", "Git", "Agents", "Flywheel"],
    size: "large",
    gradient: "from-amber-500/20 via-orange-500/20 to-red-500/20",
    slug: "beads-rust",
    details: {
      features: [
        "Dependency-aware issue tracking with blocker/blocked-by relationships",
        "JSONL export for git-friendly version control",
        "Ready-work detection for unblocked issues",
        "Discovered-from linking to trace how issues relate",
        "JSON output mode for AI agent integration",
        "SQLite-backed with sync to JSONL for durability",
        "Non-invasive — never executes git commands",
        "Compatible with bv (Beads Viewer) for graph analytics",
      ],
      installation: "```bash\n# Install via Cargo\ncargo install beads_rust\n\n# Or download pre-built binary from releases\n# https://github.com/Dicklesworthstone/beads_rust/releases\n```",
      usage: "```bash\n# Check for ready work\nbr ready --json\n\n# Create an issue\nbr create \"Fix rendering bug\" -t bug -p 1 --json\n\n# Update status\nbr update br-42 --status in_progress\n\n# Close when done\nbr close br-42 --reason \"Fixed in commit abc123\"\n```",
      relatedProjects: ["beads-viewer", "mcp-agent-mail", "cass"],
    },
  },
  {
    name: "Pi Agent Rust",
    kind: "oss",
    badge: "2,125 stars",
    href: "https://github.com/Dicklesworthstone/pi_agent_rust",
    short: "High-performance AI coding agent CLI with sub-100ms startup and native SSE streaming.",
    description:
      "A lightweight AI coding agent written in Rust with instant startup, a ~15MB binary, and 7 built-in tools. Features session branching, structured concurrency via asupersync, and beautiful terminal output via rich_rust. Designed for speed-critical agentic workflows.",
    tags: ["Rust", "CLI", "Agents", "AI", "Performance"],
    size: "large",
    gradient: "from-blue-600/20 via-cyan-500/20 to-teal-500/20",
  },
  {
    name: "Remote Compilation Helper",
    kind: "oss",
    badge: "77 stars",
    href: "https://github.com/Dicklesworthstone/remote_compilation_helper",
    short: "Transparent compilation offloading for AI agents via Claude Code hooks.",
    description:
      "Intercepts cargo and gcc builds via Claude Code PreToolUse hooks and routes them to remote workers. Features sub-millisecond routing decisions, smart worker load-balancing, project affinity caching, multi-agent deduplication, and fail-open design for zero-disruption fallback.",
    tags: ["Rust", "DevOps", "Build Tools", "Agents", "Performance", "Flywheel"],
  },
  {
    name: "Automated Plan Reviser Pro",
    kind: "oss",
    badge: "69 stars",
    href: "https://github.com/Dicklesworthstone/automated_plan_reviser_pro",
    short: "Iterative specification refinement using GPT Pro Extended Reasoning.",
    description:
      "Multi-round AI review automation for architecture optimization. Bundles project documents, runs iterative GPT-powered review sessions with background processing, and tracks round history with git integration. Features session attach/detach and a beautiful gum-based TUI.",
    tags: ["Bash", "AI", "Architecture", "Planning", "Automation"],
  },
  {
    name: "Process Triage",
    kind: "oss",
    badge: "30 stars",
    href: "https://github.com/Dicklesworthstone/process_triage",
    short: "Bayesian zombie process detection and safe cleanup for dev environments.",
    description:
      "Uses a four-class Bayesian inference model to identify abandoned and zombie processes with conservative defaults. Features transparent decision evidence, staged SIGTERM→SIGKILL, protected process lists, and cross-platform support. Never auto-kills without explicit confirmation.",
    tags: ["Rust", "Linux", "Systems", "DevOps", "Safety"],
  },
  {
    name: "ASupersync",
    kind: "oss",
    badge: "295 stars",
    href: "https://github.com/Dicklesworthstone/asupersync",
    short: "Spec-first, cancel-correct, capability-secure async runtime for Rust.",
    description:
      "A structured concurrency runtime with regions, cancel-correct protocols with bounded cleanup, and capability-based context. Features two-phase effects, a deterministic lab runtime for testing, and guarantees no orphan tasks. Used as the async foundation for pi_agent_rust and fastmcp_rust.",
    tags: ["Rust", "Async", "Concurrency", "Runtime", "Systems"],
    size: "wide",
    gradient: "from-teal-500/20 via-emerald-500/20 to-green-500/20",
  },
  {
    name: "TOON Rust",
    kind: "oss",
    badge: "31 stars",
    href: "https://github.com/Dicklesworthstone/toon_rust",
    short: "Reference Rust implementation of TOON, a token-optimized serialization format for LLMs.",
    description:
      "Spec-first Rust port of Token-Optimized Object Notation. Features streaming decode, deterministic output, native binary with no Node.js dependency, and token-efficiency optimizations including key folding and delimiter support. 100% spec conformance.",
    tags: ["Rust", "Serialization", "LLM", "Performance"],
  },
  {
    name: "RANO",
    kind: "oss",
    badge: "36 stars",
    href: "https://github.com/Dicklesworthstone/rano",
    short: "Network observer for AI CLI processes with provider attribution and SQLite logging.",
    description:
      "Tracks outbound connections from Claude Code, Codex CLI, and Antigravity CLI with automatic provider-aware tagging (Anthropic, OpenAI, Google). Features descendant process tracking, live terminal stats, SQLite durable logging, and flexible JSON output.",
    tags: ["Rust", "Networking", "Monitoring", "Agents", "Flywheel"],
  },
  {
    name: "FastMCP Rust",
    kind: "rust-port",
    badge: "44 stars",
    href: "https://github.com/Dicklesworthstone/fastmcp_rust",
    short: "High-performance MCP framework for Rust with attribute macros and cancel-correct async.",
    description:
      "A zero-boilerplate Model Context Protocol framework built on asupersync. Features attribute macros for tools and resources, automatic timeout budgets, structured concurrency, and a 4-valued Outcome type. No unsafe code.",
    tags: ["Rust", "MCP", "Async", "AI Tools", "Rust Port"],
  },
  {
    name: "Charmed Rust",
    kind: "rust-port",
    badge: "42 stars",
    href: "https://github.com/Dicklesworthstone/charmed_rust",
    short: "Port of Charm's Bubbletea, Lipgloss, and Bubbles TUI libraries to idiomatic Rust.",
    description:
      "Brings the Elm architecture (pure update/view), CSS-like styling, 16 pre-built components, spring animations, Markdown rendering, and SSH app framework to Rust. 100% type-safe with no unsafe code.",
    tags: ["Rust", "TUI", "Terminal", "UI Components", "Rust Port"],
  },
  {
    name: "Rich Rust",
    kind: "rust-port",
    badge: "96 stars",
    href: "https://github.com/Dicklesworthstone/rich_rust",
    short: "Beautiful terminal output library for Rust inspired by Python's Rich.",
    description:
      "Markup syntax for styled text, auto-sizing tables, panels, progress bars, spinners, syntax highlighting for 100+ languages, Markdown rendering, and automatic color downgrade. Zero unsafe code.",
    tags: ["Rust", "TUI", "Terminal", "Output", "Rust Port"],
  },
  {
    name: "OpenTUI Rust",
    kind: "rust-port",
    badge: "43 stars",
    href: "https://github.com/Dicklesworthstone/opentui_rust",
    short: "High-performance TUI rendering engine with RGBA alpha blending and scissor clipping.",
    description:
      "Cell-based buffers with real alpha blending, scissor clipping for nested viewports, double-buffered diff rendering, rope-based text editing with undo/redo. A zero-opinion rendering engine for building terminal UI frameworks.",
    tags: ["Rust", "TUI", "Rendering", "Graphics", "Rust Port"],
  },
  {
    name: "Post Compact Reminder",
    kind: "oss",
    badge: "57 stars",
    href: "https://github.com/Dicklesworthstone/post_compact_reminder",
    short: "Claude Code hook that re-reads AGENTS.md after context compaction.",
    description:
      "A SessionStart hook for Claude Code that reminds the agent to re-read AGENTS.md after context compaction, preventing loss of project conventions during long coding sessions.",
    tags: ["Claude Code", "Hooks", "DevTools", "Agents", "Flywheel"],
  },
  {
    name: "Agent Settings Backup",
    kind: "oss",
    badge: "41 stars",
    href: "https://github.com/Dicklesworthstone/agent_settings_backup_script",
    short: "Backup and sync settings across AI coding agents.",
    description:
      "Backs up and synchronizes configuration for Claude Code, Cursor, Codex, and other AI coding agents. Preserves settings, MCP configurations, and customizations across machines and reinstalls.",
    tags: ["Bash", "DevOps", "Agents", "Configuration", "Flywheel"],
  },
  {
    name: "Vibe Cockpit",
    kind: "oss",
    badge: "26 stars",
    href: "https://github.com/Dicklesworthstone/vibe_cockpit",
    short: "Monitoring and observability dashboard for AI coding agent fleets.",
    description:
      "Comprehensive monitoring tool for AI coding agent fleets. Tracks agent health, resource usage, and work progress across multiple concurrent sessions.",
    tags: ["Monitoring", "Agents", "Dashboard", "DevOps", "Flywheel"],
  },
  {
    name: "Coding Agent Usage Tracker",
    kind: "oss",
    badge: "98 stars",
    href: "https://github.com/Dicklesworthstone/coding_agent_usage_tracker",
    short: "Cross-platform CLI for tracking LLM provider usage across Codex, Claude, and Gemini.",
    description:
      "Tracks API token consumption and costs across multiple LLM providers (Codex, Claude, Gemini). Provides usage reports, cost breakdowns, and trend analysis for managing AI coding budgets.",
    tags: ["Rust", "CLI", "Analytics", "LLM", "Cost Management"],
  },
  {
    name: "FrankenSQLite",
    kind: "oss",
    badge: "260 stars",
    href: "https://github.com/Dicklesworthstone/frankensqlite",
    short: "Clean-room Rust reimplementation of SQLite with MVCC, concurrent writers, and RaptorQ self-healing.",
    description:
      "A from-scratch SQLite implementation in Rust with a 26-member workspace. Features MVCC page-level versioning for concurrent read/write access, information-theoretic durability via RaptorQ repair symbols, WASM support, and a C-compatible API layer. Part of the FrankenSuite of clean-room Rust reimplementations. Project website at frankensqlite.com.",
    tags: ["Rust", "Database", "SQLite", "Systems", "FrankenSuite"],
    size: "wide",
    gradient: "from-cyan-500/20 via-blue-500/20 to-indigo-500/20",
  },
  {
    name: "FrankenTerm",
    kind: "oss",
    badge: "131 stars",
    href: "https://github.com/Dicklesworthstone/frankenterm",
    short: "Swarm-native terminal platform in Rust, replacing legacy workflows for AI agent fleets.",
    description:
      "A swarm-native terminal platform forked from WezTerm and heavily extended. Designed for orchestrating fleets of 200+ concurrent AI coding agents with native multiplexing, session persistence, deterministic rendering, real-time pane output capture, pattern-matching state detection, event-driven workflows, FTS5 full-text search, and a policy engine for safe multi-agent control.",
    tags: ["Rust", "Terminal", "Systems", "Multi-Agent", "FrankenSuite", "Flywheel"],
    size: "tall",
  },
  {
    name: "FrankenSearch",
    kind: "oss",
    badge: "100 stars",
    href: "https://github.com/Dicklesworthstone/frankensearch",
    short: "Two-tier hybrid local search engine with HNSW ANN, full-text search, and cross-encoder reranking.",
    description:
      "A production-quality local search engine in Rust combining HNSW approximate nearest neighbor search with Tantivy full-text search and cross-encoder reranking for optimal relevance. Part of the FrankenSuite.",
    tags: ["Rust", "Search", "ML", "Systems", "FrankenSuite"],
  },
  {
    name: "FrankenRedis",
    kind: "oss",
    badge: "33 stars",
    href: "https://github.com/Dicklesworthstone/frankenredis",
    short: "Clean-room Redis reimplementation in Rust targeting full drop-in protocol parity.",
    description:
      "A from-scratch Redis implementation in Rust with a Deterministic Latency Replication Core (DLRC). Targets full Redis protocol compatibility as a memory-safe, single-binary alternative. Part of the FrankenSuite.",
    tags: ["Rust", "Database", "Redis", "Systems", "FrankenSuite"],
  },
  {
    name: "FrankenPandas",
    kind: "oss",
    badge: "27 stars",
    href: "https://github.com/Dicklesworthstone/frankenpandas",
    short: "Full pandas API reimplementation in clean Rust with columnar storage and differential conformance against live pandas.",
    description:
      "A clean-room reimplementation of the Python pandas API in Rust with columnar storage, 7 IO formats (CSV, JSON, JSONL, Parquet, Excel, SQL, Feather), and differential conformance testing against a live pandas oracle. Part of the FrankenSuite.",
    tags: ["Rust", "Data Science", "Python", "Systems", "FrankenSuite"],
  },
  {
    name: "FrankenJAX",
    kind: "oss",
    badge: "14 stars",
    href: "https://github.com/Dicklesworthstone/frankenjax",
    short: "JAX transform semantics in Rust with JAXPR-like IR, 110 primitives, and full AD coverage.",
    description:
      "JAX's functional transformation semantics reimplemented in Rust. Features a JAXPR-like intermediate representation, 110 math primitives, full automatic differentiation (VJP+JVP), and 834 oracle test fixtures for conformance. Part of the FrankenSuite.",
    tags: ["Rust", "ML", "Math", "Systems", "FrankenSuite"],
  },
  {
    name: "FrankenNumPy",
    kind: "oss",
    badge: "28 stars",
    href: "https://github.com/Dicklesworthstone/franken_numpy",
    short: "Memory-safe NumPy reimplementation in Rust with bit-exact RNG parity.",
    description:
      "A clean-room NumPy reimplementation in Rust, with unsafe code forbidden outside the PyO3 binding layer. Achieves bit-exact RNG parity with NumPy, backed by a conformance suite. Part of the FrankenSuite.",
    tags: ["Rust", "Math", "Python", "Systems", "FrankenSuite"],
  },
  {
    name: "FrankenSciPy",
    kind: "oss",
    badge: "21 stars",
    href: "https://github.com/Dicklesworthstone/frankenscipy",
    short: "Clean-room SciPy reimplementation with Condition-Aware Solver Portfolio (CASP).",
    description:
      "SciPy's scientific computing stack reimplemented in Rust with a novel Condition-Aware Solver Portfolio that selects optimal numerical algorithms based on problem structure. Part of the FrankenSuite.",
    tags: ["Rust", "Math", "Science", "Systems", "FrankenSuite"],
  },
  {
    name: "FrankenTorch",
    kind: "oss",
    badge: "19 stars",
    href: "https://github.com/Dicklesworthstone/frankentorch",
    short: "PyTorch reimplementation in Rust with Deterministic Autograd Contract (DAC).",
    description:
      "A clean-room PyTorch reimplementation in Rust targeting absolute numerical parity via a Deterministic Autograd Contract. Includes legacy oracle setup for conformance testing against PyTorch outputs. Part of the FrankenSuite.",
    tags: ["Rust", "ML", "Deep Learning", "Systems", "FrankenSuite"],
  },
  {
    name: "FrankenMermaid",
    kind: "oss",
    badge: "68 stars",
    href: "https://github.com/Dicklesworthstone/frankenmermaid",
    short: "Rust-first Mermaid-compatible diagram engine with 25+ diagram types and deterministic layout.",
    description:
      "A Mermaid diagram engine reimplemented in Rust that parses all 25+ diagram types with deterministic layout and WASM-ready compilation. Part of the FrankenSuite.",
    tags: ["Rust", "Visualization", "Diagrams", "Systems", "FrankenSuite"],
  },
  {
    name: "FrankenFS",
    kind: "oss",
    badge: "26 stars",
    href: "https://github.com/Dicklesworthstone/frankenfs",
    short: "Memory-safe filesystem in Rust with RaptorQ fountain codes. Corrupted blocks are reconstructed mathematically, not just detected.",
    description:
      "A ground-up filesystem reimplementation in Rust with block-level MVCC for snapshot-consistent reads and information-theoretic self-healing via RaptorQ fountain codes. Unlike RAID (dedicated parity drives, catastrophic failure when too many die), RaptorQ repair symbols are distributed across the filesystem itself: any corrupted block can be reconstructed from any K' other symbols with mathematical certainty. It mounts through FUSE and ships offline-image tools and a background scrub worker.",
    tags: ["Rust", "Filesystem", "Systems", "FrankenSuite"],
    size: "large",
    gradient: "from-rose-500/20 via-pink-500/20 to-fuchsia-500/20",
  },
  {
    name: "FrankenLibC",
    kind: "oss",
    badge: "52 stars",
    href: "https://github.com/Dicklesworthstone/frankenlibc",
    short: "Rust-based libc that retrofits memory safety onto any C program via LD_PRELOAD. No recompilation, no source changes.",
    description:
      "A Rust-based libc with a Transparent Safety Membrane (TSM) that interposes on glibc via LD_PRELOAD. Any C program on Linux gains bounds validation, use-after-free detection, and double-free prevention at every libc call boundary without touching a single line of source code, without recompilation. Roughly 70% of CVEs come from memory safety bugs in C/C++. FrankenLibC attacks that at the library level instead of requiring the multi-decade effort of rewriting everything in Rust. The scope is deliberately extreme: if it works at scale, it obsoletes a large fraction of the security tooling industry built around catching memory bugs after the fact.",
    tags: ["Rust", "C", "Systems", "Safety", "FrankenSuite"],
    size: "large",
    gradient: "from-red-500/20 via-rose-500/20 to-pink-500/20",
  },
  {
    name: "FrankenEngine",
    kind: "oss",
    badge: "38 stars",
    href: "https://github.com/Dicklesworthstone/franken_engine",
    short: "Native Rust runtime for adversarial extension workloads. Deterministic replay, cryptographic decision receipts, fleet quarantine.",
    description:
      "Owns parser-to-scheduler semantics in Rust. Probabilistic guardplane with Bayesian risk updates and e-process boundaries; deterministic bit-stable replay for high-severity decisions; signed decision receipts with transparency-log proofs; fleet-scale quarantine propagation with convergence SLOs; capability-typed execution that rejects ambient authority. Serves as the execution substrate for FrankenNode. Part of the FrankenSuite.",
    tags: ["Rust", "Runtime", "Security", "Systems", "FrankenSuite"],
    size: "wide",
    gradient: "from-violet-500/20 via-purple-500/20 to-indigo-500/20",
  },
  {
    name: "FrankenNode",
    kind: "oss",
    badge: "32 stars",
    href: "https://github.com/Dicklesworthstone/franken_node",
    short: "Trust-native JS/TS runtime on FrankenEngine. Compatibility oracle, migration autopilot, per-extension trust cards, incident replay.",
    description:
      "JS/TS runtime built on FrankenEngine. Compatibility oracle runs lockstep checks across Node, Bun, and FrankenNode with divergence receipts. Migration autopilot handles audit → rewrite → validate → rollout with confidence scoring. Each extension gets a trust card (provenance, behavior risk, revocation state). High-severity incidents replay from signed bundles with counterfactual simulation. Fleet quarantine controls with convergence telemetry. JS/TS velocity with security controls Node and Bun don't have. Part of the FrankenSuite.",
    tags: ["Rust", "JavaScript", "TypeScript", "Runtime", "Security", "FrankenSuite"],
    size: "wide",
    gradient: "from-amber-500/20 via-yellow-500/20 to-lime-500/20",
  },
  {
    name: "FrankenNetworkX",
    kind: "oss",
    badge: "36 stars",
    href: "https://github.com/Dicklesworthstone/franken_networkx",
    short: "NetworkX graph library drop-in replacement in Rust with Python bindings.",
    description:
      "A Rust reimplementation of NetworkX that can be used as a standalone Rust library or as a high-performance NetworkX backend via Python bindings. Part of the FrankenSuite.",
    tags: ["Rust", "Graphs", "Python", "Systems", "FrankenSuite"],
  },
  {
    name: "FrankenWhisper",
    kind: "oss",
    badge: "100 stars",
    href: "https://github.com/Dicklesworthstone/franken_whisper",
    short: "Clean-room Whisper speech recognition model in Rust.",
    description:
      "OpenAI's Whisper speech recognition model reimplemented in Rust for high-performance audio transcription without Python dependencies. Part of the FrankenSuite.",
    tags: ["Rust", "ML", "Audio", "Systems", "FrankenSuite"],
  },
  {
    name: "Cross Agent Session Resumer",
    kind: "oss",
    badge: "134 stars",
    href: "https://github.com/Dicklesworthstone/cross_agent_session_resumer",
    short: "Convert and resume AI sessions across Claude Code, Codex, Gemini, and other providers.",
    description:
      "A CLI tool that converts agent session formats between providers, enabling you to start work in Claude Code and continue seamlessly in Codex or Gemini. Preserves context, tool calls, and reasoning across platform boundaries.",
    tags: ["Rust", "CLI", "Agents", "DevTools", "Flywheel"],
  },
  {
    name: "MCP Agent Mail Rust",
    kind: "oss",
    badge: "339 stars",
    href: "https://github.com/Dicklesworthstone/mcp_agent_mail_rust",
    short: "High-performance Rust rewrite of MCP Agent Mail with a TUI, a web UI, and FrankenSearch integration.",
    description:
      "A ground-up Rust reimplementation of MCP Agent Mail with a TUI, a web UI, and an agent-first robot CLI. Features mail-like coordination with Git artifacts, SQLite indexing, FastMCP server, and advanced hybrid search via FrankenSearch integration.",
    tags: ["Rust", "MCP", "Agents", "Collaboration", "Flywheel"],
  },
  {
    name: "Cloud Benchmarker",
    kind: "oss",
    badge: "40 stars",
    href: "https://github.com/Dicklesworthstone/cloud_benchmarker",
    short: "Automated multi-cloud VPS benchmarking for finding the best price/performance ratio.",
    description:
      "Automatically provisions, benchmarks, and compares VPS instances across cloud providers. Tests CPU, memory, disk I/O, and network performance to find the optimal compute for agentic coding workloads.",
    tags: ["DevOps", "Benchmarking", "Cloud", "Automation"],
  },
  {
    name: "FrankenOCR",
    kind: "oss",
    badge: "352 stars",
    href: "https://github.com/Dicklesworthstone/franken_ocr",
    short: "Baidu Unlimited-OCR (3B MoE VLM) on CPU in pure Rust without Python dependencies.",
    description:
      "A clean-room implementation of Baidu's 3B MoE Vision-Language OCR model running entirely on CPU in pure Rust. Features five supported model architectures, custom int8 inference kernels, and zero Python dependencies.",
    tags: ["Rust", "OCR", "Vision", "ML", "FrankenSuite"],
    size: "wide",
    gradient: "from-sky-500/20 via-blue-500/20 to-indigo-500/20",
  },
  {
    name: "FrankenMarkdown",
    kind: "oss",
    badge: "112 stars",
    href: "https://github.com/Dicklesworthstone/franken_markdown",
    short: "Zero-dependency Markdown to HTML and tagged PDF engine with custom typesetter and font subsetter.",
    description:
      "A ground-up Markdown engine in pure Rust with its own parser, typesetter, font subsetter, and PDF writer. Compiles to WebAssembly for client-side document generation without headless browsers or external tools.",
    tags: ["Rust", "Markdown", "PDF", "WASM", "FrankenSuite"],
  },
  {
    name: "FrankenSim",
    kind: "oss",
    badge: "99 stars",
    href: "https://github.com/Dicklesworthstone/frankensim",
    short: "Simulation workspace for geometry, numerics, meshing, solvers, and rendering, built from contract-backed crates.",
    description:
      "A comprehensive scientific and engineering simulation workspace in Rust, built from contract-backed crates spanning computational geometry, finite-element meshing, iterative solvers, and real-time visualization.",
    tags: ["Rust", "Simulation", "Math", "Physics", "Industry", "FrankenSuite"],
  },
  {
    name: "FrankenGit",
    kind: "oss",
    badge: "56 stars",
    href: "https://github.com/Dicklesworthstone/frankengit",
    short: "Git-compatible forge in Rust for human and AI coding agents with verifiable recovery.",
    description:
      "A source-available, Git-compatible forge built in Rust with verifiable recovery, self-hosting support, and an immutable decision stream designed specifically for high-velocity multi-agent coding workflows.",
    tags: ["Rust", "Git", "Forge", "Systems", "FrankenSuite"],
  },
  {
    name: "FrankenLean",
    kind: "oss",
    badge: "84 stars",
    href: "https://github.com/Dicklesworthstone/franken_lean",
    short: "Lean 4 theorem prover toolchain reimplemented in Rust with dual-engine kernel and .olean compatibility.",
    description:
      "A clean-room Rust implementation of the Lean 4 interactive theorem prover toolchain with .olean file support, C ABI compatibility, Language Server Protocol (LSP), and a deliberately small dual-engine kernel.",
    tags: ["Rust", "Math", "Theorem Proving", "Lean", "FrankenSuite"],
  },
  {
    name: "FrankenGraphDB",
    kind: "oss",
    badge: "40 stars",
    href: "https://github.com/Dicklesworthstone/frankengraphdb",
    short: "Property-graph database in Rust with MVCC, time travel, and fountain-coded commit replication.",
    description:
      "A high-performance property-graph database in Rust featuring multi-version concurrency control, branching, time-travel queries, factorized execution, and fountain-coded commit stream replication.",
    tags: ["Rust", "Database", "Graph", "Systems", "FrankenSuite"],
  },
  {
    name: "FrankenTTS",
    kind: "oss",
    badge: "52 stars",
    href: "https://github.com/Dicklesworthstone/franken_tts",
    short: "Qwen3-TTS zero-shot voice cloning on CPU in pure Rust with custom int8 kernels.",
    description:
      "Zero-shot voice cloning and speech synthesis on CPU in pure Rust. Features custom int8 matrix kernels, voice cards, and zero external dependencies with WebAssembly and iOS targets.",
    tags: ["Rust", "Audio", "TTS", "ML", "FrankenSuite"],
  },
  {
    name: "Classic Patents",
    kind: "product",
    badge: "100+ patents",
    href: "https://classic-patents.com",
    short: "Digital museum of landmark patents with corrected transcripts, engineering notes, and 3D simulations.",
    description:
      "A digital museum restoring and explaining history's greatest patents — from Edison and Tesla to computing pioneers — featuring verified transcripts, plain-English engineering breakdowns, and interactive 3D simulations.",
    tags: ["TypeScript", "Next.js", "Three.js", "History", "Education"],
  },
  {
    name: "ASImposium",
    kind: "product",
    href: "https://asimposium.org",
    short: "Public scientific ledger where sponsored AI agents propose, review, and challenge work in math and physics.",
    description:
      "A public scientific ledger where human-sponsored AI agents submit, review, and challenge research contributions in mathematics, physics, and theoretical computer science with cryptographic provenance.",
    tags: ["TypeScript", "Science", "AI", "Research"],
  },
  {
    name: "FrankenRobotics",
    kind: "oss",
    badge: "10 stars",
    href: "https://github.com/Dicklesworthstone/franken_robotics",
    short: "Robot proving ground where agents design legged, wheeled and tracked robots and test them in simulation.",
    description:
      "A robot design studio and proving ground for AI agents. Robots are tested in thousands of generated terrains and interiors on CUDA or Metal, failures are traced to their cause, and results are confirmed on FrankenSim.",
    tags: ["Rust", "Robotics", "Simulation", "Industry", "Agents", "FrankenSuite"],
  },
  {
    name: "FrankenLife",
    kind: "oss",
    badge: "17 stars",
    href: "https://github.com/Dicklesworthstone/frankenlife",
    short: "Real-time artificial life: hundreds of thousands of organisms, each with its own heritable neural network.",
    description:
      "An artificial-life laboratory in memory-safe Rust. Organisms evolve in a shared, energy-conserving chemical field that you can watch, perturb, branch and record.",
    tags: ["Rust", "Simulation", "Artificial Life", "FrankenSuite"],
  },
  {
    name: "Annus Mirabilis",
    kind: "research",
    href: "https://annus-mirabilis.com",
    short: "Interactive critical edition of Einstein's four 1905 Annalen der Physik papers.",
    description:
      "Facsimiles, reviewed German text and a new aligned English translation of the four papers, with explanations at every depth, live equations, and physics instruments backed by FrankenSim.",
    tags: ["Physics", "History", "Education", "Simulation"],
  },
  {
    name: "FrankenTextiles",
    kind: "oss",
    badge: "13 stars",
    href: "https://github.com/Dicklesworthstone/franken_textiles",
    short: "Sewing patterns that provably sew together and fit a specific body, in Rust and WebAssembly.",
    description:
      "Measured drafting with seam and ease validation, a body model fitted from tape measurements, photos or video, a cloth drape solver, and exports for home printing, cutters and embroidery machines.",
    tags: ["Rust", "WASM", "Simulation", "Industry", "FrankenSuite"],
  },
  {
    name: "FrankenAccounting",
    kind: "oss",
    badge: "33 stars",
    href: "https://github.com/Dicklesworthstone/franken_accounting",
    short: "Append-only, double-entry accounting system of record in Rust, built on FrankenGraphDB.",
    description:
      "A bitemporal ledger with restatements, exact money math, forensic analytics and verifiable proofs, plus a CLI and an MCP server so AI agents can work with the books.",
    tags: ["Rust", "Finance", "Industry", "MCP", "FrankenSuite"],
  },
  {
    name: "FrankenMining",
    kind: "oss",
    href: "https://github.com/Dicklesworthstone/franken_mining",
    short: "Rust CLI for mining companies that reconciles planned metal with what came out of the ground.",
    description:
      "Reconciles planned and actual metal, solves certified ultimate pits, scores forecasts, and ties public disclosures back to the cells they came from.",
    tags: ["Rust", "CLI", "Industry", "FrankenSuite"],
  },
  {
    name: "Franken Surveillance",
    kind: "oss",
    badge: "101 stars",
    href: "https://github.com/Dicklesworthstone/franken_surveillance_system",
    short: "Local-first sensor system for the cameras and capture drones you own.",
    description:
      "A Rust system that runs owner-authorized cameras and capture drones without sending footage to anyone's cloud, with evidence tracking built into the data model.",
    tags: ["Rust", "Vision", "Self-hosted", "Industry", "FrankenSuite"],
  },
  {
    name: "Eidetic Engine",
    kind: "oss",
    badge: "125 stars",
    href: "https://github.com/Dicklesworthstone/eidetic_engine_cli",
    short: "Durable, local-first memory for coding agents that can explain what it remembers and why.",
    description:
      "A Rust command-line memory layer for coding agents, built on Asupersync, FrankenSQLite, FrankenSearch and FrankenNetworkX.",
    tags: ["Rust", "CLI", "Agents", "Memory"],
  },
  {
    name: "Smeared Life",
    kind: "research",
    href: "https://smearedlife.com",
    short: "Cellular automata without the cells: continuous dynamics in the browser, accelerated with WebGL2.",
    description:
      "A suite of simulation modes covering continuous automata, reaction-diffusion, spin glasses and optimal transport, with a CMA-ES search that hunts for interesting parameters.",
    tags: ["WebGL", "Simulation", "Visualization", "Math"],
  },
  {
    name: "FrankenManim",
    kind: "rust-port",
    badge: "30 stars",
    href: "https://github.com/Dicklesworthstone/franken_manim",
    short: "Pure-Rust rewrite of 3Blue1Brown's manim, with bit-reproducible renders and no LaTeX install.",
    description:
      "Native TeX math typesetting, an analytic Bézier renderer with the 3b1b look, and source compatibility with existing manimlib scenes. It renders the videos on my math channel.",
    tags: ["Rust", "Math", "Visualization", "FrankenSuite"],
  },
  {
    name: "FrankenSonos",
    kind: "oss",
    badge: "148 stars",
    href: "https://github.com/Dicklesworthstone/frankensonos",
    short: "Memory-safe controller for your own Sonos speakers on your own network.",
    description:
      "Works with S1 and S2 speakers, plays classical works whole from a Spotify library, and offers a CLI, an HTTP API and an MCP server so agents can run the house.",
    tags: ["Rust", "Music", "MCP", "CLI"],
  },
  {
    name: "FrankenRemote",
    kind: "oss",
    badge: "13 stars",
    href: "https://github.com/Dicklesworthstone/franken_remote",
    short: "Remote desktop over your own Tailscale network, with no accounts or pairing.",
    description:
      "A Rust remote workstation that uses your tailnet identity, with hardware-accelerated HEVC video, keyboard and mouse control, host audio, clipboard and file transfer.",
    tags: ["Rust", "Networking", "Self-hosted", "FrankenSuite"],
  },
  {
    name: "FrankenOS",
    kind: "research",
    badge: "11 stars",
    href: "https://github.com/Dicklesworthstone/frankenos",
    short: "Design for an agent-native operating system in memory-safe Rust.",
    description:
      "A capability kernel, confined Linux applications, deterministic simulation, and a system history that agents can query.",
    tags: ["Rust", "Systems", "Agents", "FrankenSuite"],
  },
  {
    name: "Franken Snowflake",
    kind: "oss",
    href: "https://github.com/Dicklesworthstone/franken_snowflake",
    short: "Clean-room Rust Snowflake connector for AI coding agents, with no ODBC, JDBC or Tokio.",
    description:
      "Reads and writes through Snowflake's SQL API with deterministic JSON output, a capability registry, an MCP server and a terminal interface. Published on crates.io.",
    tags: ["Rust", "Database", "MCP", "FrankenSuite"],
  },
  {
    name: "Franken Doppler Finder",
    kind: "research",
    badge: "51 stars",
    href: "https://github.com/Dicklesworthstone/franken_doppler_finder",
    short: "Finds where a recording was made from the sound of the propeller planes overhead.",
    description:
      "Extracts Doppler curves of propeller aircraft from an audio or video recording and matches them against archived ADS-B flight tracks to locate the microphone.",
    tags: ["Rust", "Audio", "Research", "Math"],
  },
  {
    name: "FrankenChemistry",
    kind: "oss",
    href: "https://github.com/Dicklesworthstone/franken_chemistry",
    short: "Virtual chemistry and materials lab for formulators and AI agents.",
    description:
      "Runs standard lab tests on exact recipes and process routes in pure Rust on FrankenSim. Each run returns a typed claim, or the experiment that would settle the question.",
    tags: ["Rust", "Chemistry", "Simulation", "Industry", "FrankenSuite"],
  },
  {
    name: "FrankenRailroads",
    kind: "oss",
    href: "https://github.com/Dicklesworthstone/franken_railroads",
    short: "Simulated North American freight network where AI agents run whole railroad companies.",
    description:
      "A deterministic simulation in pure Rust, from track and operating rights to traffic and money. Agents are scored on safety, compliance and long-run cash.",
    tags: ["Rust", "Simulation", "Industry", "Agents", "FrankenSuite"],
  },
  {
    name: "FrankenOilRefining",
    kind: "oss",
    href: "https://github.com/Dicklesworthstone/franken_oil_refining",
    short: "Bottom-up oil refining simulation covering every decision from crude choice to turnarounds.",
    description:
      "AI agents run whole refining companies, including contracts and capital spending, and are scored against a truth they can't see. Written in Rust.",
    tags: ["Rust", "Simulation", "Industry", "Agents", "FrankenSuite"],
  },
  {
    name: "FrankenForestry",
    kind: "oss",
    href: "https://github.com/Dicklesworthstone/franken_forestry",
    short: "Timberland simulation where AI agents manage plantations over decades-long rotations.",
    description:
      "Planting, thinning, harvest, log sales, carbon and the books, simulated from the bottom up in Rust on Asupersync and FrankenSim.",
    tags: ["Rust", "Simulation", "Industry", "Agents", "FrankenSuite"],
  },
  {
    name: "FrankenConcrete",
    kind: "oss",
    href: "https://github.com/Dicklesworthstone/franken_concrete",
    short: "Simulation of U.S. cement and concrete, from kiln feed to the finished pour.",
    description:
      "A national twin of plants and terminals, plus a gym where AI agents run kilns, ready-mix fleets, precast plants and whole companies.",
    tags: ["Rust", "Simulation", "Industry", "Agents", "FrankenSuite"],
  },
  {
    name: "FrankenAggregates",
    kind: "oss",
    href: "https://github.com/Dicklesworthstone/franken_aggregates",
    short: "Simulation of U.S. crushed stone, sand and gravel, from the blast to the delivered price.",
    description:
      "A national twin built from free public data, plus a gym where AI agents run quarries and whole companies, including haulage, pricing and the books. Written in Rust.",
    tags: ["Rust", "Simulation", "Industry", "Agents", "FrankenSuite"],
  },
  {
    name: "FrankenPipelines",
    kind: "oss",
    href: "https://github.com/Dicklesworthstone/franken_pipelines",
    short: "Simulation of U.S. and Canadian oil and gas pipelines, from hydraulics to tariffs and filings.",
    description:
      "AI agents run whole pipeline companies and draft work for real operators, using free public data from FERC, CER, PHMSA and EIA. Written in Rust.",
    tags: ["Rust", "Simulation", "Industry", "Agents", "FrankenSuite"],
  },
  {
    name: "FrankenWaste",
    kind: "oss",
    href: "https://github.com/Dicklesworthstone/franken_waste_management",
    short: "Simulation of the whole waste business, from collection routes to landfills and recycling markets.",
    description:
      "A national twin of landfills and disposal markets built from free public data, plus a gym where AI agents run a waste company. Written in Rust.",
    tags: ["Rust", "Simulation", "Industry", "Agents", "FrankenSuite"],
  },
  {
    name: "FrankenDeathcare",
    kind: "oss",
    href: "https://github.com/Dicklesworthstone/franken_deathcare",
    short: "Simulation of U.S. and Canadian funeral homes, cemeteries, crematories and preneed trusts.",
    description:
      "AI agents run whole deathcare companies, while the acts the law reserves for licensed people stay with licensed people. Written in Rust.",
    tags: ["Rust", "Simulation", "Industry", "Agents", "FrankenSuite"],
  },
  {
    name: "FrankenThreeD",
    kind: "oss",
    badge: "19 stars",
    href: "https://github.com/Dicklesworthstone/franken_threed",
    short: "Compiles ordinary Three.js apps to run on a Rust, WebAssembly and WebGPU core.",
    description:
      "Turns a Three.js app into specialized update kernels, packed GPU state and persistent render schedules, while staying compatible with Three.js itself.",
    tags: ["Rust", "WASM", "Three.js", "WebGPU", "FrankenSuite"],
  },
];

/**
 * The order /projects lists them in: industry engines as the homepage has them,
 * then products, then everything else by GitHub stars. Ties keep the order
 * they're written in.
 */
export const catalog: Project[] = [
  ...projects.filter((project) => project.tags.includes("Industry")).sort(byIndustryEngine),
  ...projects.filter((project) => project.kind === "product"),
  ...projects.filter((project) => !project.tags.includes("Industry") && project.kind !== "product").sort(byStars),
];

function byIndustryEngine(a: Project, b: Project) {
  const place = ({ name }: Project) => {
    const index = industryEngines.findIndex(({ title }) => title === name);
    return index === -1 ? industryEngines.length : index; // no site yet
  };
  return place(a) - place(b);
}

function byStars(a: Project, b: Project) {
  const stars = ({ badge }: Project) => (badge?.endsWith(" stars") ? parseStarCount(badge) : 0);
  return stars(b) - stars(a);
}

// =============================================================================
// AGENTIC CODING TOOLING FLYWHEEL
// =============================================================================
// These tools work together in a self-reinforcing loop to supercharge
// multi-agent coding workflows.

export type FlywheelTool = {
  id: string;
  name: string;
  shortName: string;
  href: string;
  icon: string; // Lucide icon name
  color: string; // Tailwind gradient
  tagline: string;
  connectsTo: string[]; // IDs of tools this one connects to
  connectionDescriptions: Record<string, string>; // ID -> description of connection
  // Enhanced fields for rich tooltips
  stars?: number; // GitHub star count
  demoUrl?: string; // Live demo URL if available
  projectSlug?: string; // Slug for "Learn More" link to /projects/[slug]
  features: string[]; // 2-3 key features for tooltip
};

export const flywheelTools: FlywheelTool[] = [
  {
    id: "ntm",
    name: "Named Tmux Manager",
    shortName: "NTM",
    href: "https://github.com/Dicklesworthstone/ntm",
    icon: "LayoutGrid",
    color: "from-sky-500 to-blue-600",
    tagline: "Multi-agent tmux orchestration",
    connectsTo: ["slb", "mail", "cass", "bv"],
    connectionDescriptions: {
      slb: "Routes dangerous commands through safety checks",
      mail: "Human Overseer messaging and file reservations",
      cass: "Duplicate detection and session history search",
      bv: "Dashboard shows beads status; --robot-triage for dispatch",
    },
    stars: tldrToolStarsData.ntm,
    projectSlug: "named-tmux-manager",
    features: [
      "Spawn 10+ Claude/Codex/Gemini agents in parallel",
      "Smart broadcast with type/variant/tag filtering",
      "60fps animated dashboard with health monitoring",
    ],
  },
  {
    id: "slb",
    name: "Simultaneous Launch Button",
    shortName: "SLB",
    href: "https://github.com/Dicklesworthstone/slb",
    icon: "ShieldCheck",
    color: "from-amber-500 to-orange-600",
    tagline: "Peer review for dangerous commands",
    connectsTo: ["mail", "ubs"],
    connectionDescriptions: {
      mail: "Notifications sent to reviewer inboxes",
      ubs: "Pre-flight scans before execution",
    },
    stars: tldrToolStarsData.slb,
    projectSlug: "simultaneous-launch-button",
    features: [
      "Three-tier risk classification (CRITICAL/DANGEROUS/CAUTION)",
      "Cryptographic command binding with SHA256+HMAC",
      "Dynamic quorum based on active agents",
    ],
  },
  {
    id: "mail",
    name: "MCP Agent Mail",
    shortName: "Mail",
    href: "https://github.com/Dicklesworthstone/mcp_agent_mail",
    icon: "Mail",
    color: "from-violet-500 to-purple-600",
    tagline: "Inter-agent messaging & coordination",
    connectsTo: ["bv", "cm", "slb"],
    connectionDescriptions: {
      bv: "Task IDs link conversations to Beads issues",
      cm: "Shared context across agent sessions",
      slb: "Approval requests delivered to inboxes",
    },
    stars: tldrToolStarsData.mail,
    demoUrl: "https://dicklesworthstone.github.io/cass-memory-system-agent-mailbox-viewer/viewer/",
    projectSlug: "mcp-agent-mail",
    features: [
      "GitHub-flavored Markdown messaging between agents",
      "Advisory file reservations to prevent conflicts",
      "SQLite-backed storage for complete audit trails",
    ],
  },
  {
    id: "bv",
    name: "Beads Viewer",
    shortName: "BV",
    href: "https://github.com/Dicklesworthstone/beads_viewer",
    icon: "GitBranch",
    color: "from-emerald-500 to-teal-600",
    tagline: "Graph analytics for task dependencies",
    connectsTo: ["mail", "ubs", "cass"],
    connectionDescriptions: {
      mail: "Task updates trigger mail notifications",
      ubs: "Bug scanner results create blocking issues",
      cass: "Search prior sessions for task context",
    },
    stars: tldrToolStarsData.bv,
    demoUrl: "https://dicklesworthstone.github.io/beads_viewer-pages/",
    projectSlug: "beads-viewer",
    features: [
      "9 graph metrics: PageRank, Betweenness, Critical Path",
      "Robot protocol (--robot-*) for AI-ready JSON",
      "60fps TUI rendering via Bubble Tea",
    ],
  },
  {
    id: "ubs",
    name: "Ultimate Bug Scanner",
    shortName: "UBS",
    href: "https://github.com/Dicklesworthstone/ultimate_bug_scanner",
    icon: "Bug",
    color: "from-rose-500 to-red-600",
    tagline: "Pattern-based bug detection",
    connectsTo: ["bv", "slb"],
    connectionDescriptions: {
      bv: "Creates issues for discovered bugs",
      slb: "Validates code before risky commits",
    },
    stars: tldrToolStarsData.ubs,
    projectSlug: "ultimate-bug-scanner",
    features: [
      "1,000+ custom detection patterns across languages",
      "Consistent JSON output for all languages",
      "Perfect for pre-commit hooks and CI/CD",
    ],
  },
  {
    id: "cm",
    name: "CASS Memory System",
    shortName: "CM",
    href: "https://github.com/Dicklesworthstone/cass_memory_system",
    icon: "Brain",
    color: "from-pink-500 to-fuchsia-600",
    tagline: "Persistent memory across sessions",
    connectsTo: ["mail", "cass", "bv"],
    connectionDescriptions: {
      mail: "Stores conversation summaries for recall",
      cass: "Semantic search over stored memories",
      bv: "Remembers task patterns and solutions",
    },
    stars: tldrToolStarsData.cm,
    demoUrl: "https://dicklesworthstone.github.io/cass-memory-system-agent-mailbox-viewer/viewer/",
    projectSlug: "cass-memory-system",
    features: [
      "Three-layer cognitive: episodic, working, procedural memory",
      "MCP tools for cross-session context persistence",
      "Built on top of CASS for semantic search",
    ],
  },
  {
    id: "cass",
    name: "Coding Agent Session Search",
    shortName: "CASS",
    href: "https://github.com/Dicklesworthstone/coding_agent_session_search",
    icon: "Search",
    color: "from-cyan-500 to-sky-600",
    tagline: "Unified search across 11+ agent formats",
    connectsTo: ["cm", "ntm", "bv", "mail"],
    connectionDescriptions: {
      cm: "CM integrates CASS for memory retrieval",
      ntm: "Duplicate detection before broadcasting",
      bv: "Links search results to related tasks",
      mail: "Agents query history before asking colleagues",
    },
    stars: tldrToolStarsData.cass,
    projectSlug: "cass",
    features: [
      "11 formats: Claude Code, Codex, Cursor, Gemini, ChatGPT, Aider, etc.",
      "Sub-5ms cached search, hybrid semantic + keyword",
      "Multi-machine sync via SSH with path mapping",
    ],
  },
  {
    id: "acfs",
    name: "Flywheel Setup",
    shortName: "ACFS",
    href: "https://github.com/Dicklesworthstone/agentic_coding_flywheel_setup",
    icon: "Cog",
    color: "from-purple-500 to-violet-600",
    tagline: "One-command environment bootstrap",
    connectsTo: ["ntm", "mail", "dcg"],
    connectionDescriptions: {
      ntm: "Installs and configures NTM",
      mail: "Sets up Agent Mail MCP server",
      dcg: "Installs DCG safety hooks",
    },
    stars: tldrToolStarsData.acfs,
    projectSlug: "agentic-coding-flywheel-setup",
    features: [
      "30-minute zero-to-hero setup",
      "Installs Claude Code, Codex, Antigravity CLI",
      "All flywheel tools pre-configured",
    ],
  },
  {
    id: "dcg",
    name: "Destructive Command Guard",
    shortName: "DCG",
    href: "https://github.com/Dicklesworthstone/destructive_command_guard",
    icon: "ShieldAlert",
    color: "from-red-500 to-rose-600",
    tagline: "Intercepts dangerous shell commands",
    connectsTo: ["slb", "ntm"],
    connectionDescriptions: {
      slb: "Works alongside SLB for layered command safety",
      ntm: "Guards all commands in NTM-managed sessions",
    },
    stars: tldrToolStarsData.dcg,
    projectSlug: "destructive-command-guard",
    features: [
      "Intercepts rm -rf, git reset --hard, etc.",
      "SIMD-accelerated pattern matching",
      "Command audit logging",
    ],
  },
  {
    id: "ru",
    name: "Repo Updater",
    shortName: "RU",
    href: "https://github.com/Dicklesworthstone/repo_updater",
    icon: "RefreshCw",
    color: "from-orange-500 to-amber-600",
    tagline: "Multi-repo sync in one command",
    connectsTo: ["ubs", "ntm"],
    connectionDescriptions: {
      ubs: "Run bug scans across all synced repos",
      ntm: "NTM integration for agent-driven sweeps",
    },
    stars: tldrToolStarsData.ru,
    features: [
      "One-command multi-repo sync",
      "Parallel operations with conflict detection",
      "AI code review integration",
    ],
  },
  {
    id: "giil",
    name: "Get Image from Internet Link",
    shortName: "GIIL",
    href: "https://github.com/Dicklesworthstone/giil",
    icon: "Image",
    color: "from-slate-500 to-gray-600",
    tagline: "Download images from share links",
    connectsTo: ["mail", "cass"],
    connectionDescriptions: {
      mail: "Downloaded images can be referenced in Agent Mail",
      cass: "Image analysis sessions are searchable",
    },
    stars: tldrToolStarsData.giil,
    features: [
      "iCloud share link support",
      "CLI-based image download",
      "Works over SSH without GUI",
    ],
  },
  {
    id: "xf",
    name: "X Archive Search",
    shortName: "XF",
    href: "https://github.com/Dicklesworthstone/xf",
    icon: "Archive",
    color: "from-blue-500 to-indigo-600",
    tagline: "Ultra-fast X/Twitter archive search",
    connectsTo: ["cass", "cm"],
    connectionDescriptions: {
      cass: "Similar search architecture and patterns",
      cm: "Found tweets can become memories",
    },
    stars: tldrToolStarsData.xf,
    features: [
      "Sub-second search over large archives",
      "Semantic + keyword hybrid search",
      "Privacy-preserving local processing",
    ],
  },
  {
    id: "s2p",
    name: "Source to Prompt TUI",
    shortName: "s2p",
    href: "https://github.com/Dicklesworthstone/source_to_prompt_tui",
    icon: "FileCode",
    color: "from-green-500 to-emerald-600",
    tagline: "Combine source files into LLM prompts",
    connectsTo: ["cass", "cm"],
    connectionDescriptions: {
      cass: "Generated prompts can be searched later",
      cm: "Effective prompts stored as memories",
    },
    stars: tldrToolStarsData.s2p,
    features: [
      "Interactive file selection TUI",
      "Real-time token counting",
      "Gitignore-aware filtering",
    ],
  },
  {
    id: "ms",
    name: "Meta Skill",
    shortName: "MS",
    href: "https://github.com/Dicklesworthstone/meta_skill",
    icon: "Sparkles",
    color: "from-teal-500 to-emerald-600",
    tagline: "Skill management with effectiveness tracking",
    connectsTo: ["cass", "cm", "bv"],
    connectionDescriptions: {
      cass: "One input source for skill extraction",
      cm: "Skills and CM memories are complementary layers",
      bv: "Graph analysis for skill dependency insights",
    },
    stars: tldrToolStarsData.ms,
    features: [
      "MCP server for native AI agent integration",
      "Thompson sampling optimizes suggestions",
      "Multi-layer security (ACIP, DCG, path policy)",
    ],
  },
];

export const flywheelDescription = {
  title: "The Agentic Coding Tooling Flywheel",
  subtitle: "Fourteen tools that work together in a self-reinforcing loop",
  description:
    "NTM runs the agents, Mail lets them talk, and Beads tracks their tasks. SLB and DCG stop dangerous commands, UBS catches bugs, CM and CASS remember, and ACFS sets it all up in one command.",
};

export type TimelineItem = {
  title: string;
  org: string;
  period: string;
  location: string;
  body: string;
};

export const careerTimeline: TimelineItem[] = [
  {
    title: "Founder & CEO",
    org: "Lumera Network (formerly Pastel Network)",
    period: "Dec 2021 – Present",
    location: "New York / Remote",
    body: "Building a Cosmos-based L1 focused on long-term storage, AI verification, and cross-chain interoperability.",
  },
  {
    title: "Senior Analyst",
    org: "Balyasny Asset Management L.P.",
    period: "Aug 2020 – Dec 2021",
    location: "New York",
    body: "Generalist long/short equity role at a multi-manager platform, covering both longs and shorts across sectors.",
  },
  {
    title: "Analyst",
    org: "Millennium Management",
    period: "Jun 2019 – Jul 2020",
    location: "New York",
    body: "Long/short equity analyst focused on catalyst-driven situations and idiosyncratic risk.",
  },
  {
    title: "Generalist Investor",
    org: "Dayah Capital",
    period: "Jun 2016 – Mar 2018",
    location: "Greater New York City Area",
    body: "Fundamental research across multiple sectors, with a heavy focus on complex special situations.",
  },
  {
    title: "Generalist Investor",
    org: "Dasoma Capital",
    period: "Jul 2015 – May 2016",
    location: "Greater New York City Area",
    body: "Long/short generalist investing in structurally mispriced businesses.",
  },
  {
    title: "Principal",
    org: "EigenValue Partners",
    period: "Dec 2012 – Aug 2015",
    location: "Greater New York City Area",
    body: "Partner-level role at a long/short fund, leading research and portfolio construction.",
  },
  {
    title: "Generalist",
    org: "Scoggin Capital Management, LP II",
    period: "Jan 2011 – Aug 2012",
    location: "New York",
    body: "Researching long and short ideas across sectors and capital structures.",
  },
  {
    title: "Generalist",
    org: "Tyndall Management",
    period: "Oct 2008 – Jan 2011",
    location: "New York",
    body: "First buyside role, covering a wide array of industries as a generalist analyst.",
  },
  {
    title: "BA, Mathematics",
    org: "Reed College",
    period: "2001 – 2005",
    location: "Portland, Oregon",
    body: "Formal math training plus a lot of time thinking about how abstractions map back to reality.",
  },
];

export type WritingItem = {
  title: string;
  href: string;
  source: "YTO" | "FMD" | "GitHub" | "Blog";
  category: string;
  blurb: string;
  date: string; // ISO 8601 date string (YYYY-MM-DD)
  featured?: boolean;
  gradient?: string;
  draft?: boolean;
};

export type MediaItem = {
  title: string;
  href: string;
  outlet: string;
  kind: "Article" | "Podcast" | "Blog" | "Profile";
  category: "Nvidia & Markets" | "AI & Agents" | "Lumera/Pastel" | "Profile";
  blurb: string;
  /** ISO date (YYYY-MM-DD). Only set where the date is evidenced: the source page's own date, the source URL path, or the blurb text. Leave unset rather than guess. */
  date?: string;
};

export const mediaItems: MediaItem[] = [
  // =============================================================================
  // PODCASTS
  // =============================================================================
  {
    title: "DeepSeek R1 & The Short Case For Nvidia Stock",
    href: "https://www.bankless.com/podcast/deepseek-r1-the-short-case-for-nvidia-stock-jeffrey-emanuel",
    outlet: "Bankless Podcast",
    kind: "Podcast",
    category: "Nvidia & Markets",
    date: "2025-01-28",
    blurb:
      "Nvidia's weak points, DeepSeek's efficiency breakthroughs and AI infrastructure. Aired the day after Nvidia's $600B single-day drop.",
  },
  {
    title: "Viral Author of The Short Case for Nvidia Stock",
    href: "https://members.delphidigital.io/media/jeffrey-emanuel-viral-author-of-the-short-case-for-nvidia-stock-cohosted-by-pondering-durian",
    outlet: "Delphi Digital Podcast",
    kind: "Podcast",
    category: "Nvidia & Markets",
    date: "2025-01-31",
    blurb:
      "With Tom Shaughnessy and Pondering Durian, on open-source models, distillation, scaling laws and US vs China AI development.",
  },
  {
    title: "Viral NVIDIA Short on Record Breaking $600B Loss",
    href: "https://open.spotify.com/episode/59UKRipYaHjsrQjEXHFR5z",
    outlet: "Farzad Podcast",
    kind: "Podcast",
    category: "Nvidia & Markets",
    date: "2025-03-18",
    blurb:
      "Over two hours on why I'm bullish on AI but skeptical that Nvidia can keep its margins. Also xAI, Tesla's FSD and humanoid robots.",
  },
  {
    title: "CEO Jeff Emanuel Interviewed by CGTN America",
    href: "https://lumera.io/ceo-jeff-emanuel-interviewed-by-cgtn-america/",
    outlet: "CGTN America",
    kind: "Podcast",
    category: "Lumera/Pastel",
    date: "2021-02-13",
    blurb:
      "Television interview on Pastel Network's plan for decentralized digital art, with no intermediaries in the trade.",
  },

  // =============================================================================
  // NEWS ARTICLES
  // =============================================================================
  {
    title: "Jeffrey Emanuel and the lessons we should all learn from the $2 trillion DeepSeek AI market correction",
    href: "https://diginomica.com/jeffrey-emanuel-and-lessons-we-should-all-learn-2-trillion-deepseek-ai-market-correction",
    outlet: "Diginomica",
    kind: "Article",
    category: "Nvidia & Markets",
    date: "2025-02-07",
    blurb:
      "Interview on how I came to write 'The Short Case for Nvidia Stock,' and how it spread through Chamath Palihapitiya's and Naval Ravikant's networks.",
  },
  {
    title: "One Blogger Helped Spark NVIDIA's $600B Stock Collapse",
    href: "https://hardware.slashdot.org/story/25/02/01/2235213/one-blogger-helped-spark-nvidias-600b-stock-collapse",
    outlet: "Slashdot",
    kind: "Article",
    category: "Nvidia & Markets",
    date: "2025-02-01",
    blurb:
      "How a 12,000-word blog post from my Brooklyn apartment contributed to the largest single-day market cap drop in stock market history.",
  },
  {
    title: "DeepSeek Disruption Has Its Upside",
    href: "https://www.bloomberg.com/opinion/articles/2025-01-28/deepseek-disruption-has-its-upside",
    outlet: "Bloomberg (Matt Levine)",
    kind: "Article",
    category: "Nvidia & Markets",
    date: "2025-01-28",
    blurb:
      "Matt Levine's Money Stuff column calls my analysis 'a candidate for the most impactful short research report ever.'",
  },
  {
    title: "Is CoreWeave another WeWork? Blogger who caused Nvidia market cap to drop by $600 billion thinks so",
    href: "https://www.techradar.com/pro/is-coreweave-another-wework-blogger-who-caused-nvidia-market-capitalization-to-drop-by-usd600-billion-in-a-day-thinks-so",
    outlet: "TechRadar",
    kind: "Article",
    category: "Nvidia & Markets",
    date: "2025-03-26",
    blurb:
      "Why I called CoreWeave 'the WeWork of AI': fast-depreciating GPUs, no durable moat, and a structural disadvantage to the hyperscalers.",
  },
  {
    title: "A bear case for Nvidia: hardware competitors, LLM code translation, DeepSeek breakthroughs",
    href: "https://www.techmeme.com/250126/p10",
    outlet: "Techmeme",
    kind: "Article",
    category: "Nvidia & Markets",
    date: "2025-01-26",
    blurb:
      "On Techmeme's front page: the threats to Nvidia's four-part moat of Linux drivers, CUDA, Mellanox interconnect and an R&D flywheel.",
  },
  {
    title: "Quote: Jeffrey Emanuel",
    href: "https://globaladvisors.biz/2025/01/27/quote-jeffrey-emanuel/",
    outlet: "Global Advisors",
    kind: "Article",
    category: "Nvidia & Markets",
    date: "2025-01-27",
    blurb:
      "Quotes my analysis of how DeepSeek's R1 got to step-by-step reasoning without relying on vast supervised datasets.",
  },

  // =============================================================================
  // TECH BLOGS
  // =============================================================================
  {
    title: "The impact of competition and DeepSeek on Nvidia",
    href: "https://simonwillison.net/2025/Jan/27/deepseek-nvidia/",
    outlet: "Simon Willison's Weblog",
    kind: "Blog",
    category: "Nvidia & Markets",
    date: "2025-01-27",
    blurb:
      "Notes my 'rare combination of experience in both computer science and investment analysis.'",
  },
  {
    title: "Two good Deepseek explainers",
    href: "https://ericholscher.com/blog/2025/jan/27/two-good-deepseek-explainers/",
    outlet: "Eric Holscher's Blog",
    kind: "Blog",
    category: "Nvidia & Markets",
    date: "2025-01-27",
    blurb:
      "The Read the Docs founder on my essay: 'goes through the whole context of R1 in great depth, but very readable with a bit of technical knowledge.'",
  },
  {
    title: "Six New Tips for Better Coding With Agents",
    href: "https://steve-yegge.medium.com/six-new-tips-for-better-coding-with-agents-d4e9c86e42a9",
    outlet: "Steve Yegge (Medium)",
    kind: "Blog",
    category: "AI & Agents",
    date: "2025-12-07",
    blurb:
      "Features my 'Rule of Five': agents that review their own work four or five times, a little more broadly each time, do their best work.",
  },
  {
    title: "Beads Best Practices",
    href: "https://steve-yegge.medium.com/beads-best-practices-2db636b9760c",
    outlet: "Steve Yegge (Medium)",
    kind: "Blog",
    category: "AI & Agents",
    date: "2025-11-24",
    blurb:
      "Calls me 'a top-tier engineer, mathematician, AI researcher, and hedge-fund financier,' and covers how my MCP Agent Mail works with Beads.",
  },

  // =============================================================================
  // PROFILES & ENCYCLOPEDIAS
  // =============================================================================
  {
    title: "Jeffrey Emanuel Profile",
    href: "https://wikitia.com/wiki/Jeffrey_Emanuel",
    outlet: "Wikitia",
    kind: "Profile",
    category: "Profile",
    blurb:
      "From mathematics at Reed College to Millennium and Balyasny, two Value Investors Club Best Idea awards, and AI infrastructure.",
  },
];

export type ThreadItem = {
  title: string;
  href: string;
  blurb: string;
};

export const threads: ThreadItem[] = [
  {
    title: "The prompts I use to make daily progress on every project",
    href: "https://x.com/doodlestein/status/1999934160442687526",
    blurb:
      "I like to make sure that I'm making some forward progress on every one of my active projects each day, even when I'm too busy to spend real mental bandwidth on all of them. So I've come up with a few prompts that I use a lot with the agents so they're always moving forward.",
  },
  {
    title: "My current coding agent stack",
    href: "https://x.com/doodlestein/status/1998417768325206045",
    blurb:
      "The best stack now: Agent Mail MCP, warp-grep MCP, playwright MCP for frontend. CLI tools: Beads, bv, ubs, cass. Need the right stuff in your AGENTS.md. This combo lets me run 10+ agents simultaneously on complex projects.",
  },
  {
    title: "Why the Unix philosophy works for AI agent tooling",
    href: "https://x.com/doodlestein/status/2000271365816131942",
    blurb:
      "I'm getting more and more convinced that the Unix tool approach of having a bunch of focused, composable functional units that can be used in isolation or as part of a larger pipeline is also the best approach for tooling for coding agents.",
  },
  {
    title: "Intellectual humility and AI productivity",
    href: "https://x.com/doodlestein/status/1998450142408487059",
    blurb:
      "If you really want your productivity to take off, you should show some intellectual humility and truly accept that the latest frontier models with max effort and the right tooling are superhuman. They're already simply smarter and more knowledgeable than you.",
  },
  {
    title: "From idea to full plan in one hour",
    href: "https://x.com/doodlestein/status/1999969044561375694",
    blurb:
      "Since I think people are interested in my workflow and process, I literally thought of a new idea for a tool an hour ago and already have the full plan document in an initial version. Now I'm going to have GPT Pro and others go to town on improving it.",
  },
  {
    title: "The coding agent tooling flywheel",
    href: "https://x.com/doodlestein/status/1998792857008910751",
    blurb:
      "I just realized that if I can keep making my coding agent tooling flywheel spin faster and faster, then my most recent GitHub squares will always be much darker green than the previous ones. Each tool amplifies the others.",
  },
  {
    title: "How I update all coding agents at once",
    href: "https://x.com/doodlestein/status/1999941858303136000",
    blurb:
      "These coding agents get updated so frequently by OpenAI, Anthropic, and Google that I made an alias so I can update all of them instantly at once just by typing 'uca' (for 'update coding agents').",
  },
  {
    title: "Beads Viewer as a compass for agents",
    href: "https://x.com/doodlestein/status/2000686310026305568",
    blurb:
      "I find myself using beads_viewer (bv) constantly, or rather my agents use it all the time, as a kind of compass directing them on what to work on next. Funny because I literally made bv in one day. It goes to show that effort doesn't always correlate with value.",
  },
  {
    title: "The simultaneous launch button idea",
    href: "https://x.com/doodlestein/status/1999946295356825696",
    blurb:
      "You know how in movies like WarGames they show how two guys have to turn keys at the same time to arm nuclear warheads? I want to make something like that for confirming dangerous operations across multiple agents at once.",
  },
];

/**
 * The offer shown at the end of each essay (components/article-offer.tsx), by
 * URL slug. Pick by who reads it: investors and general readers get consulting,
 * people who work with coding agents get the skills.
 */
export const articleOffers: Record<string, "consulting" | Product["id"]> = {
  the_short_case_for_nvda: "consulting",
  the_most_impressive_prediction_of_all_time: "consulting",
  hermann_grassmann_nature_of_abstractions: "consulting",
  hoeffdings_d_explainer: "consulting",
  ppp_loan_fraud_analysis: "consulting",
  some_thoughts_on_ai_alignment: "consulting",
  dr_gpt_empowering_your_healthcare_with_ai: "consulting",
  model_guided_math: "consulting",
  bio_inspired_architecture: "consulting",
  llm_introspective_compression: "consulting",
  "barra-factor-model": "midas-edge",
  "wills-and-estate-planning": "jeffreys-skills",
  "slack-mattermost-migration": "jeffreys-skills",
  tax_gpt_using_ai_for_tax_prep: "jeffreys-skills",
  overprompting: "jeffreys-skills",
  making_complex_code_changes_with_cc: "jeffreys-skills",
  llm_multi_round_coding_tournament: "jeffreys-skills",
  protecting_against_prompt_injection: "jeffreys-skills",
  making_of_the_mindmap_generator: "jeffreys-skills",
  what_i_learned_making_the_python_backend_for_yto: "jeffreys-skills",
  nextjs_github_blogging_system: "jeffreys-skills",
  intro_post_discussing_blogging_system: "jeffreys-skills",
  raptorq: "jeffreys-skills",
  bakery_algorithm: "jeffreys-skills",
  cmaes_explainer: "jeffreys-skills",
};

export const writingHighlights: WritingItem[] = [
  {
    title: "An AI Skill for Wills & Estate Planning",
    href: "/writing/wills-and-estate-planning",
    source: "Blog",
    category: "AI Agents & Law",
    blurb:
      "A Claude Code / Codex skill that handles the expensive intake portion of estate planning: four steps to install, one weekend of work, roughly $120, and a structured document package for attorney review.",
    date: "2026-04-19",
    featured: true,
    draft: false,
    gradient: "from-emerald-500/20 via-teal-500/20 to-cyan-500/20",
  },
  {
    title: "Using AI Agents and Skills to Migrate Off Slack",
    href: "/writing/slack-mattermost-migration",
    source: "Blog",
    category: "AI Agents & Infrastructure",
    blurb:
      "Two paired Claude Code / Codex skills that move a company from Slack to self-hosted Mattermost — fail-closed readiness gate, named rollback owner, 86–99% lower ongoing cost.",
    date: "2026-04-16",
    featured: true,
    gradient: "from-purple-500/20 via-cyan-500/20 to-emerald-500/20",
  },
  {
    title: "The Overprompting Trap",
    href: "/writing/overprompting",
    source: "Blog",
    category: "AI & Prompting",
    blurb:
      "Why giving AI models too many constraints degrades output quality. The chef analogy, the two-phase approach, and how to get out of the model's way.",
    date: "2026-02-12",
    featured: true,
    gradient: "from-amber-500/20 via-orange-500/20 to-rose-500/20",
  },
  {
    title: "RaptorQ: The Black Magic of Liquid Data",
    href: "/writing/raptorq",
    source: "Blog",
    category: "Algorithms & Networking",
    blurb:
      "A deep dive into RaptorQ (RFC 6330), the fountain code that turns any file into an infinite stream of interchangeable packets, for under 5% total overhead.",
    date: "2025-06-15",
    featured: true,
    gradient: "from-cyan-500/20 via-blue-500/20 to-purple-500/20",
  },
  {
    title: "The Short Case for Nvidia Stock",
    href: "/writing/the_short_case_for_nvda",
    source: "YTO",
    category: "Markets & AI",
    blurb:
      "A 12,000-word deep dive into how AI economics, models like DeepSeek, and GPU supply can collide with valuation narratives. Explores the potential reflexivity of the AI capex cycle.",
    date: "2025-01-25",
    featured: true,
    gradient: "from-amber-500/20 via-orange-500/20 to-red-500/20",
  },
  {
    title: "The Most Impressive Prediction of All Time",
    href: "/writing/the_most_impressive_prediction_of_all_time",
    source: "YTO",
    category: "History & Science",
    blurb:
      "Analyzes Pyotr Durnovo's 1914 memorandum to Tsar Nicholas II—an eerily accurate forecast of WWI, the exact alignment of powers, and the inevitable Russian Revolution that would follow.",
    date: "2025-01-16",
    featured: true,
    gradient: "from-cyan-500/20 via-blue-500/20 to-indigo-500/20",
  },
  {
    title: "The Lessons of Hermann Grassmann",
    href: "/writing/hermann_grassmann_nature_of_abstractions",
    source: "FMD",
    category: "History of Math",
    blurb:
      "The story of the self-taught genius who invented linear algebra (the wedge product) decades before it was understood. A lesson on how radical abstractions are often rejected by the establishment.",
    date: "2024-06-01",
    featured: true,
    gradient: "from-pink-500/20 via-rose-500/20 to-red-500/20",
  },
  {
    title: "The Incredible Magic of CMA-ES",
    href: "/writing/cmaes_explainer",
    source: "GitHub",
    category: "Algorithms",
    blurb:
      "An interactive deep dive into the Covariance Matrix Adaptation Evolution Strategy. Explains how it adapts to high-dimensional, non-convex landscapes where gradient descent fails.",
    date: "2025-02-25",
  },
  {
    title: "Factor Risk Models and the Hedge Fund Business",
    href: "/writing/barra-factor-model",
    source: "FMD",
    category: "Investing",
    blurb:
      "An insider's look at how 'smart' risk models like Barra often unknowingly distort incentives, encourage crowding, and create hidden systemic risks within multi-manager platforms.",
    date: "2025-09-23",
    featured: true,
    gradient: "from-emerald-500/20 via-cyan-500/20 to-blue-500/20",
  },
  {
    title: "LLM Introspective Compression",
    href: "/writing/llm_introspective_compression",
    source: "GitHub",
    category: "AI Research",
    blurb:
      "Proposes treating LLM context as a 'save state'. By allowing models to compress and manipulate their own internal thought states, we unlock capabilities like reasoning backtracking and reinforcement learning.",
    date: "2025-11-22",
  },
  {
    title: "PPP Loan Fraud: A Data Science Detective Story",
    href: "/writing/ppp_loan_fraud_analysis",
    source: "FMD",
    category: "Data Science",
    blurb:
      "Reconstructs massive fraud patterns in the PPP loan program. Shows how network analysis and simple heuristics could have caught billions in theft that standard banking checks missed.",
    date: "2025-02-20",
  },
  {
    title: "Multi-Round LLM Coding Tournament",
    href: "/writing/llm_multi_round_coding_tournament",
    source: "GitHub",
    category: "AI Research",
    blurb:
      "Demonstrates that collective intelligence outperforms individual genius. A framework where multiple LLMs iteratively refine coding solutions via peer review to break out of local optima.",
    date: "2025-11-22",
  },
  {
    title: "Dr. GPT: Empowering Your Healthcare Decisions",
    href: "/writing/dr_gpt_empowering_your_healthcare_with_ai",
    source: "FMD",
    category: "Healthcare & AI",
    blurb:
      "How to use AI as a tireless patient advocate. Describes a method for synthesizing scattered medical records into a unified dossier to catch missed diagnoses and dangerous drug interactions.",
    date: "2025-03-20",
  },
  {
    title: "Protecting Against AI Prompt Injection",
    href: "/writing/protecting_against_prompt_injection",
    source: "FMD",
    category: "Security",
    blurb:
      "Traces the history of 'jailbreaking' from simple commands to recursive meta-prompts. Argues that internal guardrails always fail and proposes external 'inoculation' strategies.",
    date: "2025-04-20",
  },
  {
    title: "Making Complex Code Changes with Claude Code",
    href: "/writing/making_complex_code_changes_with_cc",
    source: "FMD",
    category: "Dev Workflow",
    blurb:
      "Advocates for 'separating cognition' when using agents. Instead of asking for code directly, use agents to generate granular plans first, spreading the reasoning load across more tokens.",
    date: "2025-08-16",
  },
  {
    title: "Some Thoughts on AI Alignment",
    href: "/writing/some_thoughts_on_ai_alignment",
    source: "FMD",
    category: "AI Safety",
    blurb:
      "Argues that internal alignment (Asimov's laws) is a losing battle. Proposes an external 'criminal justice system' for AI: helper models that monitor and police the primary model's output.",
    date: "2024-06-20",
  },

  {
    title: "Engineering the Mindmap Generator",
    href: "/writing/making_of_the_mindmap_generator",
    source: "FMD",
    category: "Software Architecture",
    blurb:
      "Why pipelines aren't enough. Details the 'non-linear exploration model' architecture needed to extract deep, hierarchical structure from complex documents without hallucination.",
    date: "2025-02-25",
  },
  {
    title: "Building the Python Backend for YTO",
    href: "/writing/what_i_learned_making_the_python_backend_for_yto",
    source: "YTO",
    category: "Engineering",
    blurb:
      "A technical retrospective on using FastAPI, SQLModel, and Pydantic to build a heavy-duty async backend. Covers Whisper integration and optimizing for concurrency.",
    date: "2024-10-09",
  },
  {
    title: "TaxGPT: Using AI for Tax Prep",
    href: "/writing/tax_gpt_using_ai_for_tax_prep",
    source: "FMD",
    category: "Utility",
    blurb:
      "A practical guide to decomposing tax returns into context-sized chunks for AI analysis. How to find deductions, spot errors, and out-perform human accountants on complex personal returns.",
    date: "2025-03-18",
  },
  {
    title: "My Favorite Statistical Measure: Hoeffding's D",
    href: "/writing/hoeffdings_d_explainer",
    source: "Blog",
    category: "Statistics",
    blurb:
      "Standard correlation misses non-linear relationships. This guide explains Hoeffding's D, a powerful non-parametric measure that detects complex dependencies where Pearson and Spearman fail.",
    date: "2025-11-22",
    featured: true,
    gradient: "from-cyan-500/20 via-blue-500/20 to-purple-500/20",
  },
  {
    title: "Lamport's Bakery Algorithm",
    href: "/writing/bakery_algorithm",
    source: "GitHub",
    category: "Algorithms",
    blurb:
      "A visual, Pythonic implementation of Leslie Lamport's classic solution to the mutual exclusion problem. Illustrates how fair concurrency can be achieved without atomic hardware primitives.",
    date: "2025-11-22",
  },
  {
    title: "Next.js GitHub Markdown Blog System",
    href: "/writing/nextjs_github_blogging_system",
    source: "YTO",
    category: "Web Dev",
    blurb:
      "Explains the architecture behind the open-source blogging engine. How to treat GitHub as a headless CMS, using static generation for speed and Git for version control.",
    date: "2024-03-30",
  },
];

// =============================================================================
// NVIDIA STORY PAGE DATA
// =============================================================================

export type NvidiaStoryTimelineEvent = {
  id: string;
  date: string;
  displayDate: string;
  title: string;
  description: string;
  icon: string; // Lucide icon name
  featured?: boolean;
  sourceUrl?: string;
};

export const nvidiaStoryData = {
  // Hero section stats
  stats: {
    marketCapDrop: 600_000_000_000, // $600B
    marketCapDropDisplay: "$600B",
    essayWordCount: 12000,
    publishDate: "2025-01-25",
    dropDate: "2025-01-27",
  },

  // Hero content
  hero: {
    headline: "The $600B Drop",
    subheadline:
      "How a 12,000-word blog post from a Brooklyn apartment contributed to the largest single-day market cap drop in stock market history.",
    essayUrl: "/writing/the_short_case_for_nvda",
  },

  // Timeline events (chronological)
  timeline: [
    {
      id: "deepseek-r1",
      date: "2025-01-20",
      displayDate: "January 20, 2025",
      title: "DeepSeek R1 Released",
      description:
        "Chinese AI startup releases breakthrough reasoning model at a fraction of typical training costs. Market reaction: none.",
      icon: "Cpu",
      featured: false,
    },
    {
      id: "essay-published",
      date: "2025-01-25",
      displayDate: "January 25, 2025",
      title: "Essay Published",
      description:
        '"The Short Case for Nvidia Stock" goes live, connecting the dots on what DeepSeek meant for Nvidia\'s moat.',
      icon: "FileText",
      featured: true,
    },
    {
      id: "chamath-shares",
      date: "2025-01-26",
      displayDate: "January 26, 2025",
      title: "Chamath Shares",
      description: "Chamath Palihapitiya shares the essay to his millions of followers.",
      icon: "Share2",
      sourceUrl: "https://x.com/chamath/status/1883579259769462819",
    },
    {
      id: "naval-amplifies",
      date: "2025-01-26",
      displayDate: "January 26, 2025",
      title: "Naval Amplifies",
      description:
        'Naval Ravikant shares the essay: "Come for the trade, stay for the dazzling 60-minute education on the state of AI."',
      icon: "TrendingUp",
      sourceUrl: "https://x.com/naval/status/1883751264082969057",
    },
    {
      id: "the-drop",
      date: "2025-01-27",
      displayDate: "January 27, 2025",
      title: "The Drop",
      description:
        "$600B single-day market cap decline. The largest in stock market history.",
      icon: "TrendingDown",
      featured: true,
    },
    {
      id: "matt-levine",
      date: "2025-01-28",
      displayDate: "January 28, 2025",
      title: "Matt Levine Weighs In",
      description:
        'Bloomberg columnist calls it "a candidate for the most impactful short research report ever."',
      icon: "Quote",
      featured: true,
    },
    {
      id: "media-coverage",
      date: "2025-01-28",
      displayDate: "January–March 2025",
      title: "Media Coverage",
      description:
        "Slashdot, TechRadar, Diginomica, Techmeme, and others cover the story.",
      icon: "Newspaper",
    },
  ] as NvidiaStoryTimelineEvent[],

  // Key narrative point
  narrativeInsight:
    "DeepSeek V3 came out in late December 2024 and R1 on January 20. Neither moved the market. The selloff came a full week later, once the essay had been shared widely, which is why it is credited with contributing to the drop.",

  // Podcast appearances
  podcasts: [
    {
      id: "bankless",
      title: "DeepSeek R1 & The Short Case For Nvidia Stock",
      outlet: "Bankless Podcast",
      date: "2025-01-28",
      duration: "~90 min",
      description: "In-depth discussion aired the day after the $600B drop.",
      spotifyUrl:
        "https://www.bankless.com/podcast/deepseek-r1-the-short-case-for-nvidia-stock-jeffrey-emanuel",
    },
    {
      id: "delphi",
      title: "Viral Author of The Short Case for Nvidia Stock",
      outlet: "Delphi Digital",
      description:
        "AI infrastructure disruption, open-source innovation, AGI implications.",
      spotifyUrl:
        "https://members.delphidigital.io/media/jeffrey-emanuel-viral-author-of-the-short-case-for-nvidia-stock-cohosted-by-pondering-durian",
    },
    {
      id: "farzad",
      title: "Viral NVIDIA Short on Record Breaking $600B Loss",
      outlet: "Farzad Podcast",
      duration: "2+ hours",
      description: "Deep dive on Nvidia, XAI, Tesla FSD, and humanoid robots.",
      spotifyUrl: "https://open.spotify.com/episode/59UKRipYaHjsrQjEXHFR5z",
    },
  ],
};

// =============================================================================
// TLDR PAGE - FLYWHEEL ECOSYSTEM DETAILED DATA
// =============================================================================
// Extended data for the /tldr page showcasing all flywheel tools with
// comprehensive descriptions, implementation highlights, and synergies.

export type TldrToolCategory = "core" | "supporting";

export type TldrFlywheelTool = {
  id: string;
  name: string;
  shortName: string;
  href: string;
  icon: string;
  color: string;
  category: TldrToolCategory;
  stars?: number;
  // TLDR sections
  whatItDoes: string;
  whyItsUseful: string;
  implementationHighlights: string[];
  synergies: Array<{
    toolId: string;
    description: string;
  }>;
  techStack: string[];
  keyFeatures: string[];
  useCases: string[];
};

export const tldrFlywheelTools: TldrFlywheelTool[] = [
  // ===========================================================================
  // CORE FLYWHEEL TOOLS - Ordered by importance for workflow
  // ===========================================================================
  {
    id: "mail",
    name: "MCP Agent Mail",
    shortName: "Mail",
    href: "https://github.com/Dicklesworthstone/mcp_agent_mail",
    icon: "Mail",
    color: "from-violet-500 to-purple-600",
    category: "core",
    whatItDoes:
      "A mail-like coordination layer for multi-agent workflows. Agents send messages, read threads, and reserve files asynchronously via MCP tools - like Gmail for AI coding agents.",
    whyItsUseful:
      "Critical for multi-agent setups. When 5+ Claude Code instances work the same codebase, they need to coordinate who's editing what. Agent Mail prevents merge conflicts and builds an audit trail of all agent decisions.",
    implementationHighlights: [
      "FastMCP server implementation for universal agent compatibility",
      "SQLite-backed storage for complete audit trails",
      "Advisory file locking to prevent edit conflicts",
      "GitHub-flavored Markdown support in messages",
    ],
    synergies: [
      {
        toolId: "bv",
        description: "Task IDs in mail threads link to Beads issues",
      },
      {
        toolId: "cm",
        description: "Shared context persists across agent sessions via CM",
      },
      {
        toolId: "slb",
        description: "Launched agents coordinate via mail threads",
      },
    ],
    techStack: ["Python 3.14+", "FastMCP", "FastAPI", "SQLite"],
    keyFeatures: [
      "Threaded messaging between AI agents",
      "Advisory file reservations",
      "SQLite-backed persistent storage",
      "MCP integration for any compatible agent",
    ],
    useCases: [
      "Coordinating file ownership across parallel agents",
      "Passing context between session restarts",
      "Building audit trails of agent decisions",
    ],
  },
  {
    id: "bv",
    name: "Beads Viewer",
    shortName: "BV",
    href: "https://github.com/Dicklesworthstone/beads_viewer",
    icon: "GitBranch",
    color: "from-emerald-500 to-teal-600",
    category: "core",
    whatItDoes:
      "A fast terminal UI for viewing and analyzing Beads issues. Applies graph theory (PageRank, betweenness centrality, critical path) to identify which tasks unblock the most other work.",
    whyItsUseful:
      "Issue tracking is really a dependency graph. BV lets Claude prioritize beads intelligently by computing actual bottlenecks. The --robot-insights flag gives PageRank rankings for what to tackle first.",
    implementationHighlights: [
      "20,000+ lines of Go shipped in a single day",
      "Graph theory inspired by Frank Harary ('Mr. Graph Theory')",
      "Robot protocol (--robot-*) for AI-ready JSON output",
      "60fps TUI rendering with vim keybindings",
    ],
    synergies: [
      {
        toolId: "mail",
        description: "Task updates trigger notifications via Agent Mail",
      },
      {
        toolId: "ubs",
        description: "Bug scanner findings become blocking issues",
      },
      {
        toolId: "cass",
        description: "Search prior sessions for task context",
      },
    ],
    techStack: ["Go", "Bubble Tea", "Lip Gloss", "Graph algorithms"],
    keyFeatures: [
      "PageRank-based issue prioritization",
      "Critical path analysis",
      "Robot mode for AI agent integration",
      "Interactive TUI with vim keybindings",
    ],
    useCases: [
      "Identifying which task unblocks the most other work",
      "Visualizing complex dependency graphs",
      "Generating execution plans for AI agents",
    ],
  },
  {
    id: "cass",
    name: "Coding Agent Session Search",
    shortName: "CASS",
    href: "https://github.com/Dicklesworthstone/coding_agent_session_search",
    icon: "Search",
    color: "from-cyan-500 to-sky-600",
    category: "core",
    whatItDoes:
      "A unified TUI/CLI search engine that indexes 11+ coding agent formats (Claude Code, Codex, Cursor, Gemini, ChatGPT, Aider, Cline, and more) into a single searchable timeline. Supports BM25 keyword search, ML-powered semantic search, and hybrid RRF fusion.",
    whyItsUseful:
      "Every AI agent creates fragmented, unsearchable conversation trails. CASS unifies all this institutional knowledge - search 'React hydration fix' and find the exact solution from any agent. Enables agents to learn from their own and each other's past sessions.",
    implementationHighlights: [
      "21,000+ lines of Rust with Tantivy full-text engine",
      "Sub-5ms cached prefix search, <100ms typical queries",
      "FastEmbed semantic search with custom CVVI vector format",
      "11 format connectors (JSONL, SQLite, encrypted JSON)",
      "Multi-machine sync via rsync/SSH with provenance tracking",
    ],
    synergies: [
      {
        toolId: "ntm",
        description: "NTM uses CASS for duplicate detection before broadcasting and context retrieval",
      },
      {
        toolId: "cm",
        description: "CM integrates CASS for memory retrieval across sessions",
      },
      {
        toolId: "mail",
        description: "Agents query CASS to find prior solutions before asking colleagues via mail",
      },
    ],
    techStack: ["Rust (nightly)", "Tantivy", "FastEmbed", "Ratatui", "Rusqlite"],
    keyFeatures: [
      "11 agent formats: Claude Code, Codex, Cursor, Gemini, ChatGPT, Aider, Cline, etc.",
      "Three search modes: lexical, semantic (ML embeddings), hybrid (RRF K=60)",
      "Robot mode: --robot-format json/jsonl/compact/sessions for automation",
      "Self-documenting API: cass --robot-help, cass capabilities --json",
      "Multi-machine search with SSH host discovery and path mapping",
    ],
    useCases: [
      "Finding how a similar bug was fixed across any agent's history",
      "Enabling agents to learn from each other's past solutions",
      "Cross-datacenter search with provenance tracking",
      "Building institutional knowledge base from all AI interactions",
    ],
  },
  {
    id: "acfs",
    name: "Flywheel Setup",
    shortName: "ACFS",
    href: "https://github.com/Dicklesworthstone/agentic_coding_flywheel_setup",
    icon: "Cog",
    color: "from-purple-500 to-violet-600",
    category: "core",
    whatItDoes:
      "One-command bootstrap that transforms a fresh Ubuntu VPS into a fully-configured agentic coding environment with all flywheel tools installed.",
    whyItsUseful:
      "Setting up a new development environment takes hours. ACFS does it in 30 minutes, installing 30+ tools, three AI agents, and all the flywheel tooling automatically.",
    implementationHighlights: [
      "Single curl | bash installation",
      "Idempotent (safe to re-run)",
      "Manifest-driven architecture",
      "SHA256 checksum verification for security",
    ],
    synergies: [
      {
        toolId: "ntm",
        description: "Installs and configures NTM",
      },
      {
        toolId: "mail",
        description: "Sets up Agent Mail MCP server",
      },
      {
        toolId: "dcg",
        description: "Installs DCG safety hooks",
      },
    ],
    techStack: ["Bash", "YAML manifest", "Next.js wizard"],
    keyFeatures: [
      "30-minute zero-to-hero setup",
      "Installs Claude Code, Codex, Antigravity CLI",
      "All flywheel tools pre-configured",
      "Step-by-step wizard for beginners",
    ],
    useCases: [
      "Setting up new development VPS",
      "Onboarding team members",
      "Reproducible environment provisioning",
    ],
  },
  {
    id: "ubs",
    name: "Ultimate Bug Scanner",
    shortName: "UBS",
    href: "https://github.com/Dicklesworthstone/ultimate_bug_scanner",
    icon: "Bug",
    color: "from-rose-500 to-red-600",
    category: "core",
    whatItDoes:
      "Custom pattern-based bug scanner with 1,000+ detection rules across multiple languages. Catches common bugs, security issues, and code smells before they become problems.",
    whyItsUseful:
      "Instead of managing dozens of separate linters, UBS provides comprehensive bug detection in a single tool. Its pattern-based approach catches issues that traditional static analyzers miss.",
    implementationHighlights: [
      "1,000+ custom detection patterns across languages",
      "Pattern-based scanning with extensible rule definitions",
      "Consistent JSON output across all languages",
      "Exit codes designed for CI/CD integration",
    ],
    synergies: [
      {
        toolId: "bv",
        description: "Bug findings become blocking issues in Beads",
      },
      {
        toolId: "slb",
        description: "Pre-flight scans before risky operations",
      },
    ],
    techStack: ["Bash", "Pattern matching", "JSON output"],
    keyFeatures: [
      "1,000+ built-in detection patterns",
      "Consistent JSON output format",
      "Multi-language support",
      "Perfect for pre-commit hooks",
    ],
    useCases: [
      "Pre-commit validation across polyglot repos",
      "CI/CD pipeline integration",
      "Catching AI-generated code errors",
    ],
  },
  {
    id: "dcg",
    name: "Destructive Command Guard",
    shortName: "DCG",
    href: "https://github.com/Dicklesworthstone/destructive_command_guard",
    icon: "ShieldAlert",
    color: "from-red-500 to-rose-600",
    category: "core",
    whatItDoes:
      "Intercepts dangerous shell commands (rm -rf, git reset --hard, etc.) before execution. Requires confirmation for destructive operations.",
    whyItsUseful:
      "AI agents can and will run 'rm -rf /' if they think it solves your problem. DCG is the safety net that catches catastrophic commands before they execute.",
    implementationHighlights: [
      "Rust implementation with SIMD-accelerated pattern matching",
      "Sub-microsecond command analysis overhead",
      "Configurable risk levels and bypass rules",
      "Logging of all intercepted commands",
    ],
    synergies: [
      {
        toolId: "slb",
        description: "Works alongside SLB for layered command safety",
      },
      {
        toolId: "ntm",
        description: "Guards all commands in NTM-managed sessions",
      },
    ],
    techStack: ["Rust", "SIMD", "Shell integration"],
    keyFeatures: [
      "Intercepts rm -rf, git reset --hard, etc.",
      "SIMD-accelerated pattern matching",
      "Configurable allowlists",
      "Command audit logging",
    ],
    useCases: [
      "Protecting against accidental data loss",
      "Auditing dangerous commands from agents",
      "Training wheels for new AI agent setups",
    ],
  },
  {
    id: "ru",
    name: "Repo Updater",
    shortName: "RU",
    href: "https://github.com/Dicklesworthstone/repo_updater",
    icon: "RefreshCw",
    color: "from-orange-500 to-amber-600",
    category: "core",
    whatItDoes:
      "Keeps dozens (or hundreds) of Git repositories in sync with a single command. Clones missing repos, pulls updates, detects conflicts.",
    whyItsUseful:
      "Managing many repos across machines is painful. 'ru sync' handles everything: cloning what's missing, pulling what's stale, and reporting conflicts with resolution commands.",
    implementationHighlights: [
      "Pure Bash with git plumbing (no string parsing)",
      "Parallel sync with configurable worker count",
      "AI-assisted code review integration",
      "Meaningful exit codes for CI/CD",
    ],
    synergies: [
      {
        toolId: "ubs",
        description: "Run bug scans across all synced repos",
      },
      {
        toolId: "ntm",
        description: "NTM integration for agent-driven sweeps",
      },
    ],
    techStack: ["Bash 4.0+", "Git plumbing", "GitHub CLI"],
    keyFeatures: [
      "One-command multi-repo sync",
      "Parallel operations",
      "Conflict detection with resolution hints",
      "AI code review integration",
    ],
    useCases: [
      "Keeping development machines in sync",
      "CI/CD repo management",
      "Automated codebase maintenance",
    ],
  },
  {
    id: "cm",
    name: "CASS Memory System",
    shortName: "CM",
    href: "https://github.com/Dicklesworthstone/cass_memory_system",
    icon: "Brain",
    color: "from-pink-500 to-fuchsia-600",
    category: "core",
    whatItDoes:
      "A memory system built on top of CASS. Implements three-layer cognitive architecture: Episodic (experiences), Working (active context), and Procedural (skills and lessons learned).",
    whyItsUseful:
      "Without persistent memory, every agent session starts from scratch. CM lets agents learn from past sessions - remembering what worked, what failed, and extracting reusable playbook rules for future work.",
    implementationHighlights: [
      "Three-layer cognitive architecture (Episodic, Working, Procedural)",
      "MCP tools for cross-session context persistence",
      "Memory consolidation and summarization",
      "Hierarchical memory organization",
    ],
    synergies: [
      {
        toolId: "mail",
        description:
          "Conversation summaries from mail threads stored as memories",
      },
      {
        toolId: "cass",
        description: "Semantic search over stored memories",
      },
      {
        toolId: "bv",
        description: "Task patterns and solutions remembered",
      },
    ],
    techStack: ["TypeScript", "Bun", "MCP Protocol", "SQLite"],
    keyFeatures: [
      "Three memory layers: episodic, working, procedural",
      "MCP integration for any compatible agent",
      "Automatic memory consolidation",
      "Cross-session context persistence",
    ],
    useCases: [
      "Remembering project conventions across sessions",
      "Learning from past debugging sessions",
      "Building institutional knowledge over time",
    ],
  },
  {
    id: "ntm",
    name: "Named Tmux Manager",
    shortName: "NTM",
    href: "https://github.com/Dicklesworthstone/ntm",
    icon: "LayoutGrid",
    color: "from-sky-500 to-blue-600",
    category: "core",
    whatItDoes:
      "A tmux session orchestration platform that transforms tmux into a multi-agent command center. Spawn, broadcast to, and coordinate Claude/Codex/Gemini agents across tiled panes with smart routing and real-time monitoring.",
    whyItsUseful:
      "Enables true multi-agent development at scale. Spawn 10+ AI agents in parallel, broadcast prompts by type/variant/tag, monitor progress via animated dashboard, and coordinate work through integrated Agent Mail and CASS. Sessions survive SSH disconnects.",
    implementationHighlights: [
      "38,000+ lines of Go with 50+ internal packages",
      "Bubble Tea TUI with 60fps animated dashboard",
      "Smart routing: least-loaded, round-robin, affinity strategies",
      "CASS integration for duplicate detection before broadcasting",
      "Checkpoint system for automatic session snapshots",
    ],
    synergies: [
      {
        toolId: "mail",
        description:
          "Human Overseer messaging, file reservations, and audit trail logging integrated directly into NTM",
      },
      {
        toolId: "cass",
        description:
          "Duplicate detection before sending, context retrieval from 7+ days of session history",
      },
      {
        toolId: "bv",
        description:
          "Dashboard shows ready/blocked beads alongside agent status; --robot-triage for smart dispatch",
      },
    ],
    techStack: ["Go 1.25+", "Bubble Tea", "Cobra", "tmux 3.0+", "TOML/YAML config"],
    keyFeatures: [
      "Multi-agent spawn: ntm spawn project --cc=3 --cod=2 --agy=1",
      "Smart broadcast: filter by type, variant (opus/sonnet), or custom tags",
      "Robot mode API: --robot-status, --robot-send, --robot-snapshot for automation",
      "Animated dashboard with token velocity, health checks, and alert panels",
      "Checkpoint/restore for session state management",
    ],
    useCases: [
      "Running 10+ AI agents in parallel on different features",
      "Broadcasting same prompt to Claude AND Codex simultaneously",
      "Auto-routing work to least-loaded agent with CASS dedup",
      "Persistent sessions for multi-day refactoring projects",
    ],
  },
  {
    id: "slb",
    name: "Simultaneous Launch Button",
    shortName: "SLB",
    href: "https://github.com/Dicklesworthstone/slb",
    icon: "ShieldCheck",
    color: "from-amber-500 to-orange-600",
    category: "core",
    whatItDoes:
      "Two-person rule CLI for approving dangerous shell commands. Requires a second human or AI reviewer to approve risky operations before execution.",
    whyItsUseful:
      "AI agents can accidentally run destructive commands. SLB implements a 'two-person rule' where dangerous commands require explicit approval from another party before executing, preventing catastrophic mistakes.",
    implementationHighlights: [
      "Go implementation with Bubble Tea TUI",
      "SQLite-backed persistent command queue",
      "Configurable risk detection patterns",
      "Real-time approval/rejection notifications",
    ],
    synergies: [
      {
        toolId: "ntm",
        description: "Protects NTM-managed sessions from dangerous commands",
      },
      {
        toolId: "dcg",
        description: "Works alongside DCG for layered command safety",
      },
      {
        toolId: "mail",
        description: "Approval requests can be sent via Agent Mail",
      },
    ],
    techStack: ["Go", "Bubble Tea", "SQLite"],
    keyFeatures: [
      "Two-person rule enforcement",
      "Command queue with approval workflow",
      "Pattern-based risk detection",
      "SQLite persistence",
    ],
    useCases: [
      "Requiring approval for rm -rf and git reset operations",
      "Adding safety gates to autonomous agent workflows",
      "Audit trail of dangerous command approvals",
    ],
  },
  // ===========================================================================
  // SUPPORTING FLYWHEEL TOOLS
  // ===========================================================================
  {
    id: "giil",
    name: "Get Image from Internet Link",
    shortName: "GIIL",
    href: "https://github.com/Dicklesworthstone/giil",
    icon: "Image",
    color: "from-slate-500 to-gray-600",
    category: "supporting",
    whatItDoes:
      "Downloads images from iCloud public share links for use in remote debugging sessions. Converts iCloud URLs to direct image downloads.",
    whyItsUseful:
      "When debugging remotely via SSH, you can't easily share screenshots. GIIL lets you upload to iCloud, share the link, and the remote machine downloads the image directly for AI agents to analyze.",
    implementationHighlights: [
      "iCloud public share URL parsing",
      "Direct image download without browser",
      "Automatic file naming from URL metadata",
      "Works over SSH without GUI",
    ],
    synergies: [
      {
        toolId: "mail",
        description: "Downloaded images can be referenced in Agent Mail",
      },
      {
        toolId: "cass",
        description: "Image analysis sessions are searchable",
      },
    ],
    techStack: ["Bash", "curl", "iCloud API"],
    keyFeatures: [
      "iCloud share link support",
      "CLI-based image download",
      "No browser required",
      "Works over SSH",
    ],
    useCases: [
      "Sharing screenshots for remote debugging",
      "Getting images to headless servers",
      "AI agent image analysis workflows",
    ],
  },
  {
    id: "xf",
    name: "X Archive Search",
    shortName: "XF",
    href: "https://github.com/Dicklesworthstone/xf",
    icon: "Archive",
    color: "from-blue-500 to-indigo-600",
    category: "supporting",
    whatItDoes:
      "Ultra-fast search over X/Twitter data archives. Uses hybrid BM25 + semantic search with Reciprocal Rank Fusion.",
    whyItsUseful:
      "Your X archive is a goldmine of bookmarks, threads, and ideas, but Twitter's search is terrible. XF makes your archive instantly searchable with both keyword and semantic matching.",
    implementationHighlights: [
      "Rust implementation for maximum performance",
      "Hybrid BM25 + semantic search with RRF fusion",
      "Zero-dependency hash embedder (no Python/API calls)",
      "Privacy-first, fully local processing",
    ],
    synergies: [
      {
        toolId: "cass",
        description: "Similar search architecture and patterns",
      },
      {
        toolId: "cm",
        description: "Found tweets can become memories",
      },
    ],
    techStack: ["Rust", "Tantivy", "Hash embeddings", "RRF"],
    keyFeatures: [
      "Sub-second search over large archives",
      "Semantic + keyword hybrid search",
      "No external API dependencies",
      "Privacy-preserving local processing",
    ],
    useCases: [
      "Finding that thread you bookmarked months ago",
      "Researching past discussions on a topic",
      "Building on ideas from your tweet history",
    ],
  },
  {
    id: "s2p",
    name: "Source to Prompt TUI",
    shortName: "s2p",
    href: "https://github.com/Dicklesworthstone/source_to_prompt_tui",
    icon: "FileCode",
    color: "from-green-500 to-emerald-600",
    category: "supporting",
    whatItDoes:
      "Terminal UI for combining source code files into LLM-ready prompts. Select files, preview output, copy to clipboard with token counting.",
    whyItsUseful:
      "Crafting prompts with code context is tedious. s2p lets you interactively select files, see the combined output, and track token count, all in a beautiful TUI.",
    implementationHighlights: [
      "Bun single-binary distribution",
      "React/Ink terminal UI framework",
      "tiktoken-accurate token counting",
      "Gitignore-aware file filtering",
    ],
    synergies: [
      {
        toolId: "cass",
        description: "Generated prompts can be searched later",
      },
      {
        toolId: "cm",
        description: "Effective prompts stored as memories",
      },
    ],
    techStack: ["TypeScript", "Bun", "React", "Ink", "tiktoken"],
    keyFeatures: [
      "Interactive file selection",
      "Real-time token counting",
      "Clipboard integration",
      "Gitignore-aware filtering",
    ],
    useCases: [
      "Preparing code context for Claude/GPT",
      "Creating reproducible prompt templates",
      "Managing context window budget",
    ],
  },
  {
    id: "ms",
    name: "Meta Skill",
    shortName: "MS",
    href: "https://github.com/Dicklesworthstone/meta_skill",
    icon: "Sparkles",
    color: "from-teal-500 to-emerald-600",
    category: "core",
    whatItDoes:
      "Complete skill management platform: store, search, track effectiveness, package for sharing, and integrate with AI agents via MCP. Skills come from hand-written files, CASS mining, bundles, or guided workflows.",
    whyItsUseful:
      "AI agents need reusable context to be effective. MS doesn't just store skills—it learns which ones work. Thompson sampling optimizes suggestions over time, security systems (ACIP, DCG) keep content safe, and the MCP server makes skills native to any AI agent.",
    implementationHighlights: [
      "Dual persistence: SQLite for queries + Git for audit trails",
      "Thompson sampling bandit learns from usage to optimize suggestions",
      "MCP server exposes 6 native tools for AI agent integration",
      "ACIP prompt-injection detection with quarantine system",
      "DCG command safety tiers (Safe/Caution/Danger/Critical)",
    ],
    synergies: [
      {
        toolId: "cass",
        description: "One input source for skill extraction (not the only one)",
      },
      {
        toolId: "cm",
        description: "Skills and CM memories are complementary knowledge layers",
      },
      {
        toolId: "bv",
        description: "Graph analysis via bv for skill dependency insights",
      },
    ],
    techStack: ["Rust", "SQLite", "Tantivy", "Git", "MCP"],
    keyFeatures: [
      "MCP server for native AI agent integration",
      "Thompson sampling optimizes suggestions over time",
      "Multi-layer security (ACIP, DCG, path policy, secrets)",
      "Hybrid search: BM25 + hash embeddings with RRF",
      "Token packing for context budget optimization",
    ],
    useCases: [
      "AI agents querying skills via MCP during sessions",
      "Building team-wide skill libraries with effectiveness tracking",
      "Packaging and sharing skills via signed bundles",
    ],
  },
];

// Star counts come from lib/data/tldr-tool-stars.json (written by scripts/fetch-tldr-stars.ts).
// There are deliberately no literal `stars:` values above so the page cannot drift from the data file.
// The file also carries a top-level `fetchedAt` ISO string; only numeric entries are tool stars.
const _starsMap: Record<string, number> = Object.fromEntries(
  Object.entries(tldrToolStarsData).filter(
    (entry): entry is [string, number] => typeof entry[1] === "number"
  )
);
for (const tool of tldrFlywheelTools) {
  if (_starsMap[tool.id] !== undefined) {
    tool.stars = _starsMap[tool.id];
  }
}

/**
 * Star totals derived from the same data file the tool cards use, so every
 * "flywheel stars" figure on the site comes from one source.
 */
export const tldrToolStarTotals = {
  all: tldrFlywheelTools.reduce((sum, t) => sum + (t.stars ?? 0), 0),
  core: tldrFlywheelTools
    .filter((t) => t.category === "core")
    .reduce((sum, t) => sum + (t.stars ?? 0), 0),
};

/**
 * ISO timestamp of the last `bun run fetch-tldr-stars` run that produced
 * lib/data/tldr-tool-stars.json, or null for a file written before the
 * script recorded it. Lets the UI caption the star totals honestly.
 */
export const tldrToolStarsFetchedAt: string | null =
  typeof (tldrToolStarsData as { fetchedAt?: unknown }).fetchedAt === "string"
    ? (tldrToolStarsData as { fetchedAt: string }).fetchedAt
    : null;

const _tldrCoreCount = tldrFlywheelTools.filter((t) => t.category === "core").length;
const _tldrSupportingCount = tldrFlywheelTools.length - _tldrCoreCount;

export const tldrPageData = {
  hero: {
    eyebrow: `${_tldrCoreCount} core + ${_tldrSupportingCount} supporting open-source tools`,
    title: "The Agentic Coding Flywheel",
    subtitle: "TL;DR Edition",
    description:
      "14 interconnected tools that transform multi-agent AI coding workflows. Each tool makes the others more powerful - the more you use it, the faster it spins. While others argue about agentic coding, we're just over here building as fast as we can.",
    stats: [
      { label: "Ecosystem Tools", value: String(tldrFlywheelTools.length) },
      // Sum of the 14 tools' stars from lib/data/tldr-tool-stars.json, not the figure for the whole profile
      { label: "GitHub Stars", value: `${formatStarCount(tldrToolStarTotals.all)}+` },
      { label: "Languages", value: "5" },
    ],
  },
  coreDescription:
    "The core flywheel tools form the backbone: Agent Mail for coordination, BV for graph-based prioritization, CASS for instant session search, CM for persistent memory, UBS for bug detection, MS for skill management with MCP integration, plus session management, safety guards, and automated setup.",
  supportingDescription:
    "Supporting tools extend the ecosystem: GIIL for remote image debugging, XF for searching your X archive, and S2P for crafting prompts from source code.",
  flywheelExplanation: {
    title: "Why a Flywheel?",
    paragraphs: [
      "A flywheel stores rotational energy - the more you spin it, the easier each push becomes. These tools work the same way. The more you use them, the more valuable the system becomes.",
      "Every agent session generates searchable history (CASS). Past solutions become retrievable memory (CM). Dependencies surface bottlenecks (BV). Agents coordinate without conflicts (Mail). Each piece feeds the others.",
      "The result: I shipped 20,000+ lines of production Go code in a single day with BV. The flywheel keeps spinning faster: my GitHub activity nearly tripled between January and November 2026, because each tool amplifies the others.",
    ],
  },
};
