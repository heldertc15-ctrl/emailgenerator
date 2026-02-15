/* ── lib/email-archetypes.ts ───────────────────────────── */

/**
 * Each archetype defines a fundamentally different email design language.
 * One is randomly selected per generation and injected into the HTML system prompt,
 * so the model gets a unique structural + visual spec every time.
 */

export interface EmailArchetype {
  id: string;
  name: string;
  /** Injected into the system prompt as the visual direction */
  designBrief: string;
  /** Specific section-by-section structural instructions */
  blueprint: string;
  /** Typography instructions */
  typography: string;
  /** Decorative / texture guidance */
  texture: string;
}

const archetypes: EmailArchetype[] = [
  /* ─────────────────────────────────────────────────────── */
  {
    id: "editorial-magazine",
    name: "Editorial Magazine",
    designBrief:
      "High-fashion editorial aesthetic. Think Monocle, Cereal Magazine, Kinfolk. Extreme whitespace, understated elegance, the product/message speaks for itself. No visual noise.",
    blueprint: `
HEADER: Minimal — small brand name in uppercase 10px tracked-out sans-serif, left-aligned, with a thin 1px bottom border in a muted tone. No background color on header. Generous 32px top padding.

HERO: Text-only. Massive serif headline (42-52px Georgia) with tight letter-spacing (-1px) and 1.1 line-height. Muted subtitle beneath in 14px sans-serif with 40% opacity text color. No background color — pure white. 80px top/bottom padding. Headline can break across 2-3 lines naturally.

CONTENT: Single narrow column (480px max inside the 600px wrapper). Long-form editorial feel: 16px body text, 1.75 line-height, generous 20px paragraph spacing. No bullet points — flowing prose only.

CTA: Understated — a text link with a thin bottom border (2px solid PRIMARY), not a filled button. All-caps, 11px, tracked-out (letter-spacing: 3px). Centered. 48px vertical breathing room above and below.

DIVIDER: A single thin 1px line at 40% width, centered, very light color (#E8E8E8).

FOOTER: White background, very small muted text (11px, 50% opacity), minimal info. Elegant, not heavy.`,
    typography:
      "Headlines: Georgia, 42-52px, letter-spacing:-1px, line-height:1.1, TEXT color. Body: Arial, 15-16px, line-height:1.75, lighter shade of TEXT (e.g., #555 on white). Subtitles: Arial, 13px, uppercase, letter-spacing:2px, very muted.",
    texture:
      "Zero decorative elements. No background colors except white/#FAFAFA. No borders except the single header line and CTA underline. The emptiness IS the design. Use only whitespace and typography scale to create hierarchy."
  },

  /* ─────────────────────────────────────────────────────── */
  {
    id: "bold-geometric",
    name: "Bold Geometric",
    designBrief:
      "Bauhaus-inspired boldness. Strong color blocks, hard edges, oversized typography, asymmetric energy. Every section is a distinct color slab. Nothing subtle.",
    blueprint: `
HEADER: Full-width PRIMARY color background. Brand name in bold white 24px sans-serif, left-aligned with 24px left padding. No logo — just text. 16px vertical padding.

HERO: Full-width SECONDARY color background. Headline in bold white 38-48px sans-serif (NOT serif), all-uppercase, letter-spacing:2px. Left-aligned, not centered. Supporting text in 14px, white at 70% opacity, also left-aligned. 56px vertical padding.

CONTENT: Stark white background. Body text left-aligned, 15px, tight 1.5 line-height. If features exist, render as a 2-column table where each cell has a hard colored left border (4px solid PRIMARY) and 12px left padding.

CTA: Full-width button — stretches to 100% of the content area. PRIMARY background, white bold uppercase 16px text, letter-spacing:1px. 20px vertical padding. NO border-radius (sharp square corners). Centered text.

ACCENT STRIP: Between content and CTA, insert a 8px tall full-width solid block of SECONDARY color. Pure decoration.

FOOTER: TEXT color (dark) background, white 12px text, left-aligned. Stacked lines with 6px gaps.`,
    typography:
      "ALL headlines in bold sans-serif (Arial Black or bold Arial), uppercase, tracked. Never use serif in this archetype. Body text: regular weight Arial, 15px. Everything left-aligned — never center body text.",
    texture:
      "Color blocking is the texture. Each section should feel like a distinct rectangular slab. Use full-width background colors aggressively. Add a 4px colored top border on the entire email wrapper using PRIMARY. No gradients, no rounded corners anywhere."
  },

  /* ─────────────────────────────────────────────────────── */
  {
    id: "dark-luxe",
    name: "Dark Luxe",
    designBrief:
      "Luxury brand aesthetic — dark, moody, rich. Think high-end jewelry or automotive emails. Dark backgrounds throughout with gold/light accents. Sparse content, maximum drama.",
    blueprint: `
HEADER: Dark background (use TEXT color or #1A1A1A). Small brand name centered in 11px uppercase tracked-out (letter-spacing:4px) sans-serif, in PRIMARY or a gold/warm accent. 24px vertical padding. A 1px bottom border in rgba(255,255,255,0.1).

HERO: Very dark background (#111111 or deep SECONDARY). Large serif headline (36-44px Georgia) in white or near-white, centered. Letter-spacing: 0.5px. Below: a thin 40px-wide centered line in PRIMARY color (as a horizontal rule). Then subtitle in 13px muted sans-serif (rgba 255,255,255,0.5). 72px vertical padding — very generous.

CONTENT: Dark background (#1A1A1A or TEXT). Body text in rgba(255,255,255,0.75), 15px, centered, 1.7 line-height. Keep very short — 2 sentences max. Content area narrow (440px max).

CTA: Outlined/ghost button style — transparent background, 2px solid border in PRIMARY, text in PRIMARY, 14px uppercase tracked. Centered. 16px vertical padding, 40px horizontal. This should feel like an exclusive invitation, not a shout.

FOOTER: Same dark bg, very muted text (rgba 255,255,255,0.3), 11px, centered.`,
    typography:
      "Headlines: Georgia, centered, white, generous size. Body: Arial, 14-15px, rgba white at 70-80% opacity. Everything centered in this archetype. Use uppercase sparingly but effectively (brand name, CTA text, small labels).",
    texture:
      "Dark surfaces create luxury. The background should be near-black (#0D0D0D to #1A1A1A range). Use PRIMARY as a precious accent — only on the CTA border, the thin hero rule, and the header brand name. Never use it as a large background fill. Add 1px rgba(255,255,255,0.06) borders between sections for subtle glass-panel separation."
  },

  /* ─────────────────────────────────────────────────────── */
  {
    id: "warm-organic",
    name: "Warm Organic",
    designBrief:
      "Earthy, handcrafted, approachable. Think farmers market, artisan brand, wellness. Warm background tones, rounded shapes, friendly copy. Feels like a letter from a friend.",
    blueprint: `
HEADER: Warm light background (BACKGROUND color or a warm cream like #FDF6EC). Brand name centered in 22px serif (Georgia) in TEXT color. Below it, a small tagline in 12px italic sans-serif, muted. 28px vertical padding.

HERO: Slightly warmer/deeper background than header (blend toward SECONDARY). Headline in 32-38px Georgia, TEXT color, centered, normal letter-spacing. Below: body-style subtitle in 16px sans-serif, warm muted tone, centered, max 280px wide to feel intimate. 52px vertical padding.

CONTENT: BACKGROUND (warmest light tone). Text left-aligned, 16px, generous 1.8 line-height. If features exist, stack them vertically as single-column "cards" — each with a subtle top border (3px solid PRIMARY with border-radius), 16px padding, and 12px vertical gap between them.

CTA: Rounded pill button — PRIMARY bg, white text, 16px bold, 14px vertical / 40px horizontal padding, border-radius: 50px. Centered. Warm drop-shadow: 0 4px 14px rgba(PRIMARY, 0.25). 40px breathing room above and below.

FOOTER: Warm medium background (halfway between BACKGROUND and TEXT). Cream/white text, 13px, centered. Include a small "Made with ♥" or similar warm sign-off above the legal text.`,
    typography:
      "Headlines: Georgia, normal weight, natural case (not uppercase). Body: Arial, 15-16px, generous line-height (1.8). Everything should feel readable and warm. Use italic for small annotations or taglines.",
    texture:
      "Warmth in every pixel. Backgrounds should use warm-toned neutrals (creams, tans, warm grays — never cool blue-grays). The pill-shaped CTA with a soft shadow is the signature element. Use subtle warm-toned section backgrounds rather than hard divider lines between sections."
  },

  /* ─────────────────────────────────────────────────────── */
  {
    id: "retro-pop",
    name: "Retro Pop",
    designBrief:
      "1970s-inspired retro meets modern pop. Bold color clashing, chunky type, playful energy. Think album covers and vintage poster art. Fun, loud, memorable.",
    blueprint: `
HEADER: PRIMARY background. Brand name in bold white 28px sans-serif, centered, all-uppercase, letter-spacing:3px. 20px padding. Below the text, add a row of three small inline circles (●●●) in SECONDARY color as a playful decorative element (use HTML entities &#9679; in a span).

HERO: SECONDARY background. Massive headline — 44-56px, bold sans-serif, all-caps, centered, white. Line-height: 1.0. Intentionally tight/overlapping. Below: a contrasting color banner/ribbon — a narrow (height:36px) table row with PRIMARY background and small centered white text in 12px uppercase (like a byline or date).

CONTENT: White background. Body text 15px, centered, TEXT color. Keep punchy and short. Between paragraphs, use a decorative element: a row of alternating colored squares (small 8px table cells alternating PRIMARY and SECONDARY).

CTA: Chunky oversized button — PRIMARY bg, white text, bold 20px uppercase, letter-spacing:2px. 22px vertical padding, 48px horizontal. Border-radius: 4px only (slightly rounded but mostly chunky). Add a 4px solid SECONDARY bottom-border to give it a 3D "press" shadow effect.

FOOTER: TEXT (dark) background. White text centered, 12px. Add the ●●● decorative dots again in PRIMARY above the footer text.`,
    typography:
      "BIG and BOLD. Headlines: bold Arial/sans-serif, 44-56px, uppercase, tracked, tight line-height. Body: 15px regular. Decorative text elements (dots, dividers) are part of the design language. Never use serif in this archetype.",
    texture:
      "Color is the texture. Use PRIMARY and SECONDARY as equal partners — they should visually clash in an intentional, energetic way. Use solid color blocks (not gradients). The decorative dot elements (●●●) and alternating colored squares create pattern and rhythm. Borders should be thick (3-4px) when used."
  },

  /* ─────────────────────────────────────────────────────── */
  {
    id: "minimal-tech",
    name: "Minimal Tech",
    designBrief:
      "Silicon Valley product launch email. Clean, precise, monochrome-dominant with a single pop accent color. Think Apple, Linear, Vercel. The whitespace is the design.",
    blueprint: `
HEADER: White background. Small brand name in 13px sans-serif, semi-bold, TEXT color, left-aligned. A small colored dot (8px inline circle in PRIMARY) before the brand name. 24px padding. Nothing else in the header.

HERO: White background. Headline in 32-40px sans-serif (NOT serif), TEXT color, font-weight:600, left-aligned. Tight -0.5px letter-spacing. Subtitle in 16px, muted gray, left-aligned. No background color. 64px top padding, 40px bottom padding. The hero is pure typography on white.

CONTENT: White background. Body text 15px, left-aligned, muted TEXT (e.g., #444), 1.65 line-height. If features exist, render them as a clean stacked list: each item has a small PRIMARY colored square (6x6px) as a bullet, followed by 14px bold label, newline, 13px muted description. 16px gap between items.

CTA: Minimal filled button — PRIMARY bg, white text, 14px font-weight:600 (not bold/uppercase). 12px vertical / 28px horizontal padding, border-radius: 8px. Left-aligned (not centered). Small, precise, not oversized. 36px above, 48px below.

SECONDARY INFO: If relevant, a light gray (#F5F5F5) full-width bar with centered 13px muted text. Simple and quiet.

FOOTER: White background, 12px gray text (#999), left-aligned. Single line: "Company · Unsubscribe". Ultra minimal.`,
    typography:
      "All sans-serif (Arial/Helvetica). No serif anywhere. Headlines: 600 weight, tight letter-spacing, TEXT color. Body: regular weight, slightly muted. Sizes are restrained — max headline 40px. The hierarchy comes from weight and color contrast, not from size extremes.",
    texture:
      "Almost zero decoration. No background colors except white and one optional #F5F5F5 strip. No borders except the subtle feature list bullets. The PRIMARY color appears in exactly 3 places: the header dot, the feature bullets, and the CTA button. Nothing else. Precision is the aesthetic."
  },

  /* ─────────────────────────────────────────────────────── */
  {
    id: "split-panel",
    name: "Split Panel",
    designBrief:
      "Magazine spread meets email. Two-column visual energy in the hero, then clean single-column below. Creates visual surprise because most emails are monotonously single-column throughout.",
    blueprint: `
HEADER: Thin bar — 1px bottom border only (#E0E0E0), white bg. Brand name left-aligned, 12px uppercase tracked sans-serif, TEXT color. 20px vertical padding.

HERO: Two-column table (50/50 split) at full 600px width. LEFT column: SECONDARY background, 300px wide. Headline in 30-36px white Georgia, left-aligned with 32px padding. Subtitle in 14px white at 70% opacity beneath. RIGHT column: PRIMARY background, 300px wide. If a product image exists, show it here; otherwise, show the CTA label in large 28px bold white sans-serif, rotated feel (achieved via uppercase + extreme letter-spacing:6px + vertical padding). Both columns have 48px vertical padding.

CONTENT: White background, single column (520px inner), centered. Body text 15px, 1.65 line-height, TEXT color. Clean and standard.

CTA: Centered filled button, PRIMARY bg, white 15px bold text, border-radius: 6px, 14px/36px padding. Standard clean.

DIVIDER: Asymmetric — a 60px-wide 3px thick line in PRIMARY, left-aligned (not centered). Adds editorial tension.

FOOTER: Light gray (#F7F7F7) background. Small dark text, centered, 12px.`,
    typography:
      "Hero headline: Georgia serif, white, generous size. Body: Arial, 15px. The split creates the typographic interest — keep the text itself clean and don't over-style.",
    texture:
      "The split-panel hero IS the texture and visual interest. The two contrasting color blocks side-by-side create energy. Below the hero, keep everything calm and single-column to let the content breathe. The asymmetric divider is a subtle editorial nod."
  },

  /* ─────────────────────────────────────────────────────── */
  {
    id: "stacked-cards",
    name: "Stacked Cards",
    designBrief:
      "Modern card-based UI aesthetic brought to email. Content organized in distinct bordered cards floating on a colored background. Think of a dashboard or a Notion page layout translated to email.",
    blueprint: `
HEADER: BACKGROUND color (light/neutral). Brand name centered, 16px semi-bold sans-serif, TEXT color. Below: a short tagline in 12px muted text. 28px vertical padding.

HERO CARD: A centered "card" — white background, 520px wide (with 40px margin on each side of the 600px container), border-radius:12px (via CSS; won't work everywhere but degrades fine), 1px solid #E5E5E5 border, 40px inner padding. Inside: headline in 28-34px Georgia, TEXT color, centered. Subtitle in 14px muted sans, centered. 8px gap between them. The card floats on the BACKGROUND color that fills the wrapper.

CONTENT CARDS: 2 cards side-by-side in a 2-column table (each ~244px wide inside the 520px card area). Each has white bg, 1px border #E5E5E5, border-radius:8px, 20px inner padding. Small bold 14px title + 13px muted description. 12px gap between the two cards (via table cellspacing or padding).

CTA CARD: Full-width card (520px) with PRIMARY background, border-radius:12px, 32px padding. CTA text in white, 18px bold, centered. This card IS the button. Link wraps the entire card's content.

FOOTER: BACKGROUND color, no card. Small muted text, centered, 12px. Minimal.`,
    typography:
      "Headlines: Georgia, moderate size (28-34px). Card titles: bold sans 14px. Body: 13-14px sans, muted. The cards constrain content width naturally so text never feels too wide.",
    texture:
      "The BACKGROUND color (should be a tinted neutral — light blue-gray, warm cream, soft lavender, etc.) shows between and around the white cards, creating depth. Cards have subtle borders and optional very light shadow via box-shadow (degrades gracefully). The 12px border-radius on cards is the signature — rounds won't render in all clients but the structure still works without them."
  }
];

/* ── Selection + variation ─────────────────────────────── */

/**
 * Returns a randomly-selected archetype.
 * Optional `excludeId` lets you avoid repeating the same one back-to-back.
 */
export function pickArchetype(excludeId?: string): EmailArchetype {
  const pool = excludeId
    ? archetypes.filter((a) => a.id !== excludeId)
    : archetypes;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Generates small random micro-variations on top of the archetype
 * to prevent even same-archetype generations from looking identical.
 */
export function generateVariations(): string {
  const heroAlignments = ["left-aligned", "centered", "right-aligned"];
  const ctaPhrasing = [
    "Use action verb phrasing on the CTA (e.g. 'Shop Now', 'Get Started', 'Claim Yours').",
    "Use curiosity phrasing on the CTA (e.g. 'See What's Inside', 'Discover More', 'Explore the Collection').",
    "Use urgency phrasing on the CTA (e.g. 'Don't Miss Out', 'Limited Time', 'Act Fast').",
    "Use benefit phrasing on the CTA (e.g. 'Save 30% Today', 'Get Free Shipping', 'Unlock Your Offer')."
  ];
  const spacingMoods = [
    "Use EXTRA generous spacing — 20% more padding than typical in every section.",
    "Use TIGHT spacing — compact and information-dense, reducing standard padding by 20%.",
    "Use standard comfortable spacing."
  ];
  const heroSizes = [
    "Make the hero headline EXTRA large (add 8-12px above the archetype's suggested size).",
    "Keep the hero headline at the archetype's suggested size.",
    "Use a slightly smaller hero headline (subtract 4px) but add a prominent overline label above it in small uppercase."
  ];

  const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

  return [
    `Hero text alignment: ${pick(heroAlignments)}.`,
    pick(ctaPhrasing),
    pick(spacingMoods),
    pick(heroSizes)
  ].join("\n");
}

export { archetypes };
