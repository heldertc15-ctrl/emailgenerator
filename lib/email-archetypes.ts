/* ── lib/email-archetypes.ts ───────────────────────────── */

/**
 * Each archetype defines a fundamentally different email design language.
 * One is randomly selected per generation and injected into the HTML system
 * prompt so the model receives a unique structural + visual spec every time.
 *
 * Content modules are optional middle sections that get mixed in per
 * generation to add structural variety even within the same archetype.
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

export interface ContentModule {
  id: string;
  name: string;
  /** Instruction injected into the HTML builder prompt */
  instruction: string;
}

/* ── Content Modules Pool ──────────────────────────────── */

const contentModules: ContentModule[] = [
  {
    id: "two-col-details",
    name: "Two-Column Detail Panel",
    instruction: `Add a two-column table section between body and CTA. Each column has:
- A small uppercase label (9-10px, accent/PRIMARY color, letter-spacing:3px)
- Descriptive prose below (14px, muted text color)
- Columns separated by a 1px vertical border in rgba(255,255,255,0.06) or rgba(0,0,0,0.08) depending on bg lightness, plus 16px inner padding on the border side
- IMPORTANT: Adapt column labels to the SUBJECT MATTER of the email. Examples: wine &rarr; "In the Glass"/"At the Table", car &rarr; "Under the Hood"/"On the Road", tech &rarr; "Specs"/"Experience", travel &rarr; "The Place"/"The Stay", food &rarr; "Ingredients"/"How to Serve". Be creative and specific.`
  },
  {
    id: "pull-quote",
    name: "Pull Quote Strip",
    instruction: `Add a full-width strip with a slightly different background shade (darker or lighter than surrounding sections by ~5-10%). Contains a single impactful sentence in large italic serif (20-24px Georgia), centered, with generous padding (44px top/bottom). Optionally add a thin 1px horizontal rule above in accent color and a small attribution line below in 11px sans. The quote should be the most compelling single line from the content &mdash; something that makes the reader stop scrolling.`
  },
  {
    id: "stats-row",
    name: "Key Numbers Row",
    instruction: `Add a row of 2-3 key statistics or numbers relevant to the subject. Each stat has:
- A large bold number (28-36px, PRIMARY/accent color)
- A small label below (10px uppercase, muted, letter-spacing:2px)
- Stats evenly spaced in a table row, separated by thin 1px vertical borders or 32px+ gaps
- Numbers MUST be concrete facts from the content (e.g. "85%" for a blend, "$16.95" for price, "462 hp" for a car, "3.7B km" for a planet). Never use placeholder numbers.`
  },
  {
    id: "feature-stack",
    name: "Stacked Feature List",
    instruction: `Add 3-4 features or key selling points stacked vertically. Each feature has:
- A small accent-colored marker (a 4px left-border in PRIMARY, or a &bull; character)
- A bold label (14px, strong text color)
- A one-line description (13px, muted text)
- 16-20px gap between items
- Adapt features to the subject. For wine: grape, region, winemaker, vintage. For cars: engine, design, tech, safety. For SaaS: speed, integrations, pricing, support.`
  },
  {
    id: "testimonial",
    name: "Testimonial / Review Block",
    instruction: `Add a testimonial, expert opinion, or notable description block:
- Opening with a large &ldquo; character (36px Georgia, PRIMARY color) or a decorative quotation mark
- Quote text in 15px italic Georgia, centered
- Reviewer name/source in 11px sans, muted, with a thin dash prefix
- Subtle background change from surrounding sections
- If the subject doesn&rsquo;t have real reviews, use a fitting expert opinion, origin story detail, or evocative description attributed to the brand/maker.`
  },
  {
    id: "steps",
    name: "Steps / Process",
    instruction: `Add a 3-step vertical sequence relevant to the subject:
- Each step has a number (1, 2, 3) rendered as a small circle (24-28px wide, PRIMARY background, white text, centered) or bold number in accent color
- A bold title next to or below the number (14px)
- A brief description (13px, muted)
- Steps connected by generous 20px vertical spacing or a thin vertical line
- Adapt steps to the subject: wine &rarr; "Open / Pour / Enjoy", tech &rarr; "Setup / Connect / Launch", event &rarr; "RSVP / Arrive / Experience".`
  },
  {
    id: "highlight-band",
    name: "Highlight Band",
    instruction: `Add a narrow full-width colored band (SECONDARY or PRIMARY background) with centered white/light text: a single punchy line in 12-13px uppercase tracked (letter-spacing:2px) sans-serif. Height ~44-52px with vertical centering. Functions as a ribbon/banner breaking up the layout. Content should be the single most important differentiator, deadline, or selling point.`
  },
  {
    id: "image-caption",
    name: "Image + Caption",
    instruction: `If a product image exists in the email, add a styled caption directly below it:
- A thin 36px-wide horizontal rule in PRIMARY/accent color, centered
- Caption text in 13px italic Georgia, muted color, centered, max-width 440px
- The caption adds context the image alone cannot convey (origin, craftsmanship, a story detail, a sensory note)
- If no product image is present, skip this module entirely.`
  }
];

/* ── Archetypes ────────────────────────────────────────── */

const archetypes: EmailArchetype[] = [
  /* ────────────────────────────────────────────────────── */
  {
    id: "editorial-magazine",
    name: "Editorial Magazine",
    designBrief:
      "High-fashion editorial aesthetic. Think Monocle, Cereal Magazine, Kinfolk. Extreme whitespace, understated elegance, the product/message speaks for itself. No visual noise.",
    blueprint: `
HEADER: Small brand name in uppercase 10-11px tracked-out sans-serif, left-aligned or centered, with a thin 1px bottom border in a muted tone. No background color. 28-32px top padding.

HERO: Text-only. Massive serif headline (42-52px Georgia) with tight letter-spacing (-0.5px to -1px) and 1.1 line-height. Muted subtitle beneath in 13-14px sans at 40-50% opacity. No background color &mdash; pure white/light. 72-80px top/bottom padding.

BODY: Single narrow column (460-480px). Editorial prose: 15-16px body, 1.75 line-height, generous 20px paragraph spacing. Flowing prose only, no bullet points.

MODULES: Insert any requested content modules here, styled with maximum whitespace and minimal decoration.

CTA: Understated text link with a thin bottom border (2px solid PRIMARY). All-caps, 11px, letter-spacing:3px. Centered. 44-48px breathing room above/below. NOT a filled button.

FOOTER: Same light background, very small muted text (11px, 40-50% opacity), minimal.`,
    typography:
      "Headlines: Georgia, 42-52px, letter-spacing:-0.5px to -1px, line-height:1.1. Body: Arial, 15-16px, line-height:1.75, muted shade of TEXT. Subtitles: Arial, 13px, uppercase, letter-spacing:2px, very muted. Never bold body text.",
    texture:
      "Zero decorative elements. No background colors except white/#FAFAFA/#F8F8F8. No borders except the single header line and CTA underline. The emptiness IS the design. Only whitespace and typography scale create hierarchy."
  },

  /* ────────────────────────────────────────────────────── */
  {
    id: "bold-geometric",
    name: "Bold Geometric",
    designBrief:
      "Bauhaus-inspired boldness. Strong color blocks, hard edges, oversized typography, asymmetric energy. Every section is a distinct color slab.",
    blueprint: `
HEADER: Full-width PRIMARY color background. Brand name in bold white 22-24px sans-serif, left-aligned with 24px left padding. Text only, no logo. 16px vertical padding.

HERO: Full-width SECONDARY background. Headline in bold white 38-48px sans (NOT serif), all-uppercase, letter-spacing:2px, left-aligned. Supporting text 14px, white at 70% opacity, left-aligned. 52-56px vertical padding.

BODY: Stark white background. Body text left-aligned, 15px, tight 1.5 line-height. For features: 2-column table, each cell has a 4px left border in PRIMARY + 12px left padding.

ACCENT STRIP: Between body and CTA, a 6-8px tall full-width solid block of SECONDARY color. Pure decoration.

MODULES: Insert any requested content modules left-aligned, with hard color borders and bold labels.

CTA: Full-width button stretching to 100% content width. PRIMARY background, white bold uppercase 15-16px text, letter-spacing:1px. 18-20px vertical padding. NO border-radius (sharp square corners).

FOOTER: TEXT color (dark) background, white 11-12px text, left-aligned. Stacked lines.`,
    typography:
      "ALL headlines bold sans-serif (bold Arial), uppercase, tracked. Never use serif in this archetype. Body: regular Arial, 15px. Everything left-aligned &mdash; never center body text.",
    texture:
      "Color blocking is the texture. Each section is a distinct rectangular slab. Use full-width background colors aggressively. Add a 4px colored top border on the entire email wrapper in PRIMARY. No gradients, no rounded corners anywhere."
  },

  /* ────────────────────────────────────────────────────── */
  {
    id: "dark-luxe",
    name: "Dark Luxe",
    designBrief:
      "Luxury brand aesthetic &mdash; dark, moody, rich. Think high-end watchmaker or luxury automotive emails. Dark backgrounds throughout with warm metallic accents. Sparse content, maximum drama.",
    blueprint: `
HEADER: Dark background (#141718 or TEXT). Small brand name centered in 11px uppercase tracked (letter-spacing:4-5px) sans, in PRIMARY or warm accent. 24-28px vertical padding. 1px bottom border rgba(255,255,255,0.08).

HERO: Very dark background (SECONDARY or #111). Large serif headline (34-44px Georgia) in white, centered. Letter-spacing:0.3-0.5px. Below: a thin 36-40px centered line in PRIMARY. Then subtitle in 13-15px muted (rgba 255,255,255,0.5-0.65). Can be italic serif for elegance. 68-80px vertical padding.

BODY: Dark background (#141718 or #1A1A1A). Text rgba(255,255,255,0.72-0.78), 15px, centered, 1.7-1.8 line-height. Keep short: 2-3 sentences. Narrow column (420-440px max).

MODULES: Insert content modules here, maintaining dark backgrounds. Use rgba white text. Accent labels in PRIMARY.

CTA: Ghost/outline button: transparent bg, 2px solid PRIMARY border, text in PRIMARY, 13-14px uppercase tracked. 16px vertical / 40px horizontal padding. OR solid PRIMARY button with dark text (vary by generation). Centered.

FOOTER: Same dark bg, very muted text rgba(255,255,255,0.25-0.3), 11px, centered.`,
    typography:
      "Headlines: Georgia, centered, white, generous size. Body: Arial, 14-15px, rgba white 70-78%. Subtitle: Georgia italic or Arial. Use uppercase sparingly but effectively (brand name, CTA, small labels).",
    texture:
      "Dark surfaces create luxury. Background #0D0D0D to #1A1A1A range. PRIMARY is a precious accent &mdash; only on CTA, the thin hero rule, header brand name, and section labels. Never as large background fill. 1px rgba(255,255,255,0.06) borders between sections for subtle glass-panel separation."
  },

  /* ────────────────────────────────────────────────────── */
  {
    id: "warm-artisan",
    name: "Warm Artisan",
    designBrief:
      "Earthy, handcrafted, approachable. Think farmers market, artisan brand, natural wellness. Warm backgrounds, rounded shapes, friendly copy. Like a letter from a trusted maker.",
    blueprint: `
HEADER: Warm light background (BACKGROUND or warm cream #FDF6EC). Brand name centered in 20-22px Georgia, TEXT color. Optional small tagline in 12px italic sans, muted. 26-28px vertical padding.

HERO: Slightly warmer/deeper background than header (blending toward SECONDARY). Headline 32-38px Georgia, TEXT, centered, natural letter-spacing. Subtitle 15-16px sans, warm muted tone, centered, max 300px wide for intimacy. 48-56px vertical padding.

BODY: BACKGROUND (warmest light tone). Text left-aligned or centered, 15-16px, generous 1.8 line-height. For features: stack vertically as single-column cards with subtle 3px top-border in PRIMARY and 16px padding.

MODULES: Insert modules in warm tones. Use rounded borders (border-radius:8px where possible). Soft, inviting.

CTA: Rounded pill button: PRIMARY bg, white text, 15-16px bold, 14px/40px padding, border-radius:50px. Centered.

FOOTER: Warm medium background (between BACKGROUND and TEXT). Cream text, 12-13px, centered. Include a warm sign-off line above legal text.`,
    typography:
      "Headlines: Georgia, normal weight, natural case (not uppercase). Body: Arial, 15-16px, 1.8 line-height. Everything readable and warm. Italic for annotations or taglines.",
    texture:
      "Warmth in every pixel. Backgrounds use warm-toned neutrals (creams, tans, warm grays &mdash; never cool blue-grays). Pill CTA with soft feel is the signature. Use warm section background shifts rather than hard divider lines."
  },

  /* ────────────────────────────────────────────────────── */
  {
    id: "retro-pop",
    name: "Retro Pop",
    designBrief:
      "1970s-inspired retro meets modern pop. Bold color clashing, chunky type, playful energy. Think album covers and vintage poster art. Fun, loud, memorable.",
    blueprint: `
HEADER: PRIMARY background. Brand name bold white 26-28px sans, centered, all-uppercase, letter-spacing:3px. 18-20px padding. Below text: row of three dots (&bull;&bull;&bull;) in SECONDARY as playful decoration.

HERO: SECONDARY background. Massive headline 44-56px, bold sans, all-caps, centered, white. Line-height:1.0 (tight). Below: narrow ribbon row (height:36px) in PRIMARY bg with small centered white 11-12px uppercase text.

BODY: White background. 15px centered TEXT color. Punchy and short. Optional decorative element between paragraphs: alternating colored squares (8px table cells in PRIMARY and SECONDARY).

MODULES: Insert modules with bold color accents. Use chunky borders and strong visual weight.

CTA: Chunky oversized button: PRIMARY bg, white bold 18-20px uppercase text, letter-spacing:2px. 20-22px vertical / 44-48px horizontal padding. Border-radius:4px. Add a 4px solid darker-shade bottom border for 3D shadow effect.

FOOTER: TEXT (dark) bg. White centered 11-12px text. Repeat decorative dots in PRIMARY above footer text.`,
    typography:
      "BIG and BOLD. Headlines: bold Arial, 44-56px, uppercase, tracked, tight line-height. Body: 15px regular. Never use serif. Decorative text elements (dots, dividers) are part of the design language.",
    texture:
      "Color is the texture. PRIMARY and SECONDARY are equal partners &mdash; they should visually clash in an intentional, energetic way. Solid color blocks, no gradients. Decorative dot elements and alternating squares create rhythm. Borders 3-4px when used."
  },

  /* ────────────────────────────────────────────────────── */
  {
    id: "minimal-tech",
    name: "Minimal Tech",
    designBrief:
      "Silicon Valley product launch. Clean, precise, monochrome-dominant with a single pop accent. Think Apple, Linear, Vercel. The whitespace is the design.",
    blueprint: `
HEADER: White background. Small brand name 13px sans, font-weight:600, TEXT color, left-aligned. Small colored dot (8px inline circle in PRIMARY) before the brand name. 24px padding.

HERO: White background. Headline 32-40px sans (NOT serif), TEXT color, font-weight:600, left-aligned. Tight -0.5px letter-spacing. Subtitle 15-16px, muted gray, left-aligned. 56-64px top padding, 36-40px bottom padding.

BODY: White background. 15px, left-aligned, muted TEXT (#444-#555), 1.65 line-height. For features: stacked list with small PRIMARY colored square (6x6px) bullet, 14px bold label, 13px muted description. 16px gap.

MODULES: Insert modules left-aligned, minimal decoration. Only PRIMARY for accent elements.

CTA: Minimal filled button: PRIMARY bg, white 14px font-weight:600 (not bold/uppercase). 12px/28px padding, border-radius:8px. Left-aligned (NOT centered). Small and precise.

SECONDARY INFO: Optional light gray (#F5F5F5) full-width bar with centered 13px muted text.

FOOTER: White bg, 12px gray (#999) text, left-aligned. Ultra minimal.`,
    typography:
      "All sans-serif. No serif anywhere. Headlines: 600 weight, tight letter-spacing, TEXT color. Body: regular, slightly muted. Max headline 40px. Hierarchy from weight and color, not size extremes.",
    texture:
      "Almost zero decoration. No background colors except white and one optional #F5F5F5 strip. PRIMARY appears in exactly 3 places: header dot, feature bullets, CTA button. Precision is the aesthetic."
  },

  /* ────────────────────────────────────────────────────── */
  {
    id: "split-panel",
    name: "Split Panel",
    designBrief:
      "Magazine spread meets email. Two-column visual energy in the hero, then clean single-column below. Creates surprise because most emails are monotonously single-column.",
    blueprint: `
HEADER: Thin bar: 1px bottom border only (#E0E0E0), white bg. Brand name left-aligned, 12px uppercase tracked sans, TEXT. 20px vertical padding.

HERO: Two-column table (50/50 split, each 300px). LEFT: SECONDARY background, headline 30-36px white Georgia, left-aligned, 32px padding. Subtitle 14px white at 70% opacity. RIGHT: PRIMARY background, 300px. Product image here if available; otherwise CTA label in large 26-28px bold white sans, uppercase, letter-spacing:6px, with generous vertical padding. Both columns 44-52px vertical padding.

BODY: White background, single column (500-520px inner), centered. 15px, 1.65 line-height, TEXT.

MODULES: Insert in single-column area below body, matching the calm single-column feel.

CTA: Centered filled button, PRIMARY bg, white 15px bold, border-radius:6px, 14px/36px padding.

DIVIDER: Asymmetric &mdash; a 60px-wide 3px line in PRIMARY, left-aligned (not centered). Editorial tension.

FOOTER: Light gray (#F7F7F7) bg. Small dark text, centered, 12px.`,
    typography:
      "Hero headline: Georgia serif, white, generous. Body: Arial, 15px. The split creates typographic interest &mdash; keep text itself clean.",
    texture:
      "The split-panel hero IS the texture. Two contrasting color blocks side-by-side create energy. Below, keep everything calm single-column. The asymmetric divider is a subtle editorial nod."
  },

  /* ────────────────────────────────────────────────────── */
  {
    id: "stacked-cards",
    name: "Stacked Cards",
    designBrief:
      "Modern card-based UI aesthetic. Content in distinct bordered cards floating on a colored background. Like a dashboard or Notion page translated to email.",
    blueprint: `
HEADER: BACKGROUND color. Brand name centered, 15-16px semi-bold sans, TEXT. Optional short tagline 12px muted below. 26-28px vertical padding.

HERO CARD: Centered card: white bg, 500-520px wide, border-radius:12px, 1px solid #E5E5E5 border, 36-40px inner padding. Headline 28-34px Georgia, TEXT, centered. Subtitle 14px muted sans, centered. Floats on BACKGROUND color.

CONTENT CARDS: 2 side-by-side cards in 2-column table (~244px each). White bg, 1px #E5E5E5 border, border-radius:8px, 20px padding. Bold 14px title + 13px muted description. 12px gap between.

MODULES: Insert as additional cards, maintaining card styling (white bg, border, radius, padding).

CTA CARD: Full-width card (500-520px) with PRIMARY background, border-radius:12px, 28-32px padding. CTA text white, 16-18px bold, centered. The card IS the button.

FOOTER: BACKGROUND color, no card. Small muted text centered, 12px.`,
    typography:
      "Headlines: Georgia, 28-34px. Card titles: bold sans 14px. Body: 13-14px sans, muted. Cards constrain content width naturally.",
    texture:
      "BACKGROUND should be a tinted neutral (light blue-gray, warm cream, soft lavender). White cards float on it, creating depth. Cards have subtle borders and optional box-shadow. 12px border-radius is the signature."
  },

  /* ────────────────────────────────────────────────────── */
  {
    id: "cinematic",
    name: "Cinematic",
    designBrief:
      "Movie poster drama. Full-bleed hero imagery, dark atmosphere, minimal but impactful text. Think film premiere announcement or luxury travel. The visual does the heavy lifting.",
    blueprint: `
HEADER: Dark semi-transparent feel. Brand name centered, 10-11px uppercase tracked (letter-spacing:5px) sans, rgba(255,255,255,0.6). 22-26px padding. Very subtle 1px bottom border rgba(255,255,255,0.05).

HERO: If product image exists, show it full-width (600px wide) with zero padding. Immediately below: dark overlay section (#0D0F10 or very dark SECONDARY) with headline in 36-46px white Georgia, centered, letter-spacing:0.5px. 1-2 line max. Thin PRIMARY rule beneath (32-36px wide). 52-64px vertical padding.

BODY: Very dark bg (#111214). Minimal text: 15px, rgba(255,255,255,0.65-0.72), centered, 1.7 line-height. 2 sentences max. Narrow column (400-420px). Every word earns its place.

MODULES: Insert sparingly. Maintain dark atmosphere. Accent text in PRIMARY.

CTA: Can be ghost (outline) or solid &mdash; vary per generation. If ghost: 2px PRIMARY border, PRIMARY text. If solid: PRIMARY bg, dark text. 14px uppercase tracked. Centered.

FOOTER: Very dark bg, ultra-muted text rgba(255,255,255,0.2), 10-11px.`,
    typography:
      "Headlines: Georgia, white, large but not oversized. Body: Arial, 14-15px, subdued rgba white. Every text element earns its place. Minimal word count.",
    texture:
      "The image and darkness create atmosphere. If no image, use pure dark gradients of SECONDARY and dark neutrals. PRIMARY appears only as thin accent lines and CTA. Sections separated by barely-visible rgba borders. Cinematic letterbox feeling."
  },

  /* ────────────────────────────────────────────────────── */
  {
    id: "classic-print",
    name: "Classic Print",
    designBrief:
      "Newspaper/broadsheet inspired. Ruled lines, serif-heavy, structured columns, cream-paper background. Authoritative, informative, editorial. Like the front page of a quality newspaper or a well-designed wine label back panel.",
    blueprint: `
HEADER: Cream/paper bg (BACKGROUND or #F5F0E8). Brand name centered in 24-28px Georgia, TEXT color. Below: a thin double-line rule (two 1px borders 3px apart). 28-32px vertical padding.

HERO: Same paper background. Headline in 36-44px Georgia, TEXT, centered, normal letter-spacing. Below: byline-style subtitle in 12px italic sans, muted, centered (e.g. &ldquo;Vol. II &middot; Spring 2025&rdquo; or similar editorial framing). 44-56px vertical padding.

BODY: Paper background. Body text 15px Georgia, TEXT, 1.75 line-height, left-aligned or justified feel. Can use two narrow columns (260px each) for editorial density, or single column (480px). Thin 1px ruled lines between sections.

MODULES: Insert with ruled-line separators. Serif body text. Labels in small caps or uppercase tracked sans.

CTA: Understated: TEXT-colored filled button with white text, or outlined button with TEXT border. 13px uppercase tracked sans. Centered. 14px/32px padding.

FOOTER: Paper bg, small muted serif text centered, 11px. Include year/edition style footer.`,
    typography:
      "Primarily Georgia serif throughout: headlines AND body. Sans-serif only for small labels, bylines, and CTA text. Body 15px Georgia with 1.75 line-height. Headlines normal weight (not bold). Small caps feeling via uppercase + letter-spacing where needed.",
    texture:
      "Ruled lines (1px #D4CAB8 or similar warm gray) create structure. Paper/cream backgrounds (#F5F0E8, #FAF6EF). No color blocks. The texture is typographic: varying sizes, weights, and the interplay of ruled lines with text. Double-line rules for emphasis."
  },

  /* ────────────────────────────────────────────────────── */
  {
    id: "neon-noir",
    name: "Neon Noir",
    designBrief:
      "Very dark background with electric bright accents. Cyberpunk-adjacent, tech-forward, edgy. Think neon signage on a dark city street. The contrast between dark and bright IS the design.",
    blueprint: `
HEADER: Near-black bg (#0A0A0C). Brand name 12px uppercase tracked sans, PRIMARY (bright neon). Left-aligned. 22-24px padding. 1px bottom border in PRIMARY at 20% opacity.

HERO: Near-black bg. Headline 36-46px bold sans, PRIMARY color (bright neon), left-aligned or centered. NOT white &mdash; the headline IS the neon. Subtitle 14px rgba(255,255,255,0.5). 56-68px vertical padding. Optional: thin glowing line in PRIMARY below headline.

BODY: Dark bg (#0D0D0F to #121214). 15px rgba(255,255,255,0.7), left-aligned, 1.65 line-height. Short, punchy sentences. Technical/modern voice.

MODULES: Insert with dark backgrounds. Use PRIMARY for all accent elements. Strong contrast.

CTA: Solid PRIMARY bg (bright neon), near-black text, bold 14px uppercase, letter-spacing:1.5px. Sharp corners (no radius or max 4px). 16px/36px padding. Centered or left-aligned.

FOOTER: Near-black bg, very dim text rgba(255,255,255,0.25), 11px.`,
    typography:
      "All sans-serif. Headlines: bold, PRIMARY color (not white), large. Body: regular, dim white. Monospace (Courier) can appear in small detail labels or data points for tech flavor. But primary body stays Arial/sans.",
    texture:
      "Maximum contrast between near-black backgrounds and bright PRIMARY. PRIMARY should be a vivid hue (electric cyan, hot magenta, acid green, electric blue &mdash; never muted). Use PRIMARY at low opacity (10-20%) for subtle bg tints or border glows. No warm tones. Cool and electric."
  },

  /* ────────────────────────────────────────────────────── */
  {
    id: "soft-ethereal",
    name: "Soft Ethereal",
    designBrief:
      "Light, airy, pastel-dominated. Modern wellness, beauty, lifestyle. Lots of whitespace, soft rounded elements, gentle colors. Calming, aspirational, clean. Think glossier or modern skincare.",
    blueprint: `
HEADER: Very light bg (BACKGROUND or white). Brand name centered 14px sans, font-weight:600, TEXT. Letter-spacing:2px, uppercase. 28-32px padding. No borders.

HERO: BACKGROUND (soft pastel). Headline 32-40px Georgia, TEXT, centered, normal letter-spacing. Subtitle 14-15px sans, muted, centered. 60-72px vertical padding. Feels open and breathing.

BODY: White or very light bg. 15px, TEXT at 70% opacity, centered, 1.75 line-height. Gentle, flowing prose. Narrow column (440-460px).

MODULES: Insert with soft backgrounds, rounded borders (border-radius:12px), generous padding. Everything feels gentle.

CTA: Rounded button: PRIMARY bg, white text, 14-15px font-weight:600, border-radius:24px. 14px/36px padding. Centered. Optional subtle box-shadow.

FOOTER: Light bg, very muted small text, centered, 11px.`,
    typography:
      "Headlines: Georgia, moderate size, normal weight, never uppercase. Body: Arial, 15px, muted. Everything soft and rounded. Font weights: 400-600 range, never 700/bold.",
    texture:
      "Pastel backgrounds (soft pink, lavender, mint, pale peach, baby blue). Rounded corners on everything (12-24px radius). No hard edges. No strong color blocks. Subtle background shifts between sections rather than borders. SECONDARY should be a complementary soft pastel. PRIMARY slightly more saturated but still gentle."
  },

  /* ────────────────────────────────────────────────────── */
  {
    id: "raw-brutalist",
    name: "Raw Brutalist",
    designBrief:
      "Exposed-structure aesthetic. Monospace touches, visible grid, no polish. Anti-design that&rsquo;s actually highly intentional. Think concrete architecture, developer tools, or avant-garde galleries.",
    blueprint: `
HEADER: Medium gray bg (#E8E8E8 or #D4D4D4). Brand name in 13px Courier/monospace, TEXT, left-aligned, uppercase. 20px padding. Thick 3px bottom border in TEXT.

HERO: White or light gray bg. Headline 32-44px bold sans (Arial Black feel), TEXT, left-aligned, uppercase, letter-spacing:1-2px. Line-height:1.05 (extremely tight). Below: body text starts immediately with only 16px gap &mdash; no subtitle separation. 40-48px top padding only.

BODY: White bg with visible structure: a thin 1px dashed border (#CCC) around the content area (like a wireframe). 15px TEXT, left-aligned, 1.5 line-height (tight). Direct and factual voice.

MODULES: Insert with visible borders/structure. Use monospace for labels. Expose the grid.

CTA: Raw: TEXT bg, white text, 14px bold uppercase Courier/monospace, letter-spacing:1px. Sharp corners. 14px/32px padding. Left-aligned. No decoration.

FOOTER: Light gray bg, 11px monospace, left-aligned. Stacked lines, no fluff.`,
    typography:
      "Headlines: bold Arial, uppercase, tight line-height, TEXT color. Labels and detail text: Courier New monospace. Body: Arial 15px. The mix of monospace and sans creates the brutalist tension. Never use serif.",
    texture:
      "Exposed structure: dashed borders, visible grid lines, thick solid borders. Backgrounds only white and gray (#E8E8E8, #F0F0F0). No color &mdash; PRIMARY appears only in one element (a single thick border or the CTA). Monochromatic + raw."
  },

  /* ────────────────────────────────────────────────────── */
  {
    id: "formal-invitation",
    name: "Formal Invitation",
    designBrief:
      "Elegant invitation aesthetic. Think wedding stationery, gala invitations, luxury event announcements. Centered, ornamental, cream/ivory, refined serif typography. Every detail suggests exclusivity.",
    blueprint: `
HEADER: Ivory/cream bg (BACKGROUND or #FAF7F2). Brand name centered in 11px uppercase tracked (letter-spacing:5px) sans, muted TEXT. Above and below: thin decorative lines or small ornamental dividers using &mdash; or &#9830; characters. 32-36px padding.

HERO: Same ivory bg. Headline 34-42px Georgia, TEXT, centered, normal letter-spacing. Can break across 2 lines naturally. Below: thin centered rule (1px, 60px wide, PRIMARY). Then subtitle in 15px italic Georgia, muted. 64-76px vertical padding.

BODY: Ivory bg. 15px Georgia, TEXT at 80%, centered, 1.8 line-height. Elegant, flowing sentences. Narrow column (420-440px). Single paragraph preferred.

MODULES: Insert centered, with thin ornamental separators. All serif text. Elegant restraint.

CTA: Outlined/border button: 1px solid TEXT or PRIMARY, TEXT or PRIMARY text, 12px uppercase tracked sans, letter-spacing:2px. 14px/36px padding. Centered. Delicate, not bold.

FOOTER: Ivory bg, very muted serif 11px, centered.`,
    typography:
      "Primarily Georgia. Headlines: Georgia, 34-42px, normal weight. Body: Georgia, 15px, 1.8 line-height. Labels: Arial, 10-11px, uppercase, tracked. Use italic for subtitles and emphasis. Small caps feeling through uppercase + wide tracking.",
    texture:
      "Ornamental restraint: thin lines, small decorative characters (&mdash;, &bull;, &#9830;), generous vertical space. Backgrounds ivory/cream only. PRIMARY used sparingly as accent on rules and CTA border. No strong color fills. The elegance comes from proportion and typography, not decoration."
  },

  /* ────────────────────────────────────────────────────── */
  {
    id: "photo-story",
    name: "Photo Story",
    designBrief:
      "Image-first narrative email. The product/hero image dominates, with minimal supporting text. Think National Geographic photo essays, luxury travel lookbooks, or architectural digests. When no image is available, use bold color field as hero.",
    blueprint: `
HEADER: Transparent-feeling: very minimal. Brand name 10px uppercase tracked sans, white or muted, centered. 20px padding. Sits visually on top of or just above the hero image. Border-bottom: none.

HERO: Product image full-width (600px, no padding, edge-to-edge). If no image: solid SECONDARY bg filling the hero area (200-240px tall). Immediately below image: a narrow caption/title bar with dark bg (#1A1C1E), containing headline 24-30px white Georgia centered, with 28-36px vertical padding. This is compact &mdash; not a traditional large hero.

BODY: White or very light bg. 15px, TEXT at 75%, centered, 1.7 line-height. Brief &mdash; 2-3 sentences. The image already told the story. 420-440px narrow column.

MODULES: Insert below body. Can use darker bg for contrast with the light body section.

CTA: Simple filled button: PRIMARY bg, white 13px sans, font-weight:600, border-radius:6px. 12px/28px padding. Centered. Understated &mdash; the image is the star.

FOOTER: Light or dark bg (varies), very muted 11px text, centered.`,
    typography:
      "Headlines: Georgia, moderate size (24-30px, smaller than most archetypes because the image is the hero). Body: Arial 15px, muted. Caption text: Georgia 13px italic. Everything serves the image.",
    texture:
      "The image IS the design. Full-bleed, no padding, edge-to-edge. All other elements are restrained to let the visual breathe. Thin borders only. Minimal section backgrounds. If no image is available, a rich SECONDARY color field replaces it, maintaining the large-visual-block structure."
  }
];

/* ── Selection ─────────────────────────────────────────── */

/**
 * Returns a randomly-selected archetype.
 * Optional `excludeId` avoids repeating the same one back-to-back.
 */
export function pickArchetype(excludeId?: string): EmailArchetype {
  const pool = excludeId
    ? archetypes.filter((a) => a.id !== excludeId)
    : archetypes;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Pick 1-3 random content modules for this generation.
 */
export function pickContentModules(count?: number): ContentModule[] {
  const n = count ?? (Math.random() < 0.3 ? 1 : 2);
  const shuffled = [...contentModules].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(n, shuffled.length));
}

/* ── Micro-Variations ──────────────────────────────────── */

/**
 * Generates rich random micro-variations across structural, visual,
 * tonal, and typographic axes. Even the same archetype + modules
 * will produce visually distinct emails with different variation rolls.
 */
export function generateVariations(modules: ContentModule[]): string {
  const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

  /* Visual axes */
  const heroAlignments = ["left-aligned", "centered", "right-aligned"];

  const heroSizes = [
    "Make the hero headline EXTRA large (add 8-12px above the archetype's suggested size).",
    "Keep the hero headline at the archetype's default suggested size.",
    "Use a slightly smaller hero headline (subtract 4px) and add a prominent overline label above it in small 10px uppercase tracked sans."
  ];

  const spacingMoods = [
    "Use EXTRA generous spacing: 25% more padding than typical in every section. The email should feel very open and airy.",
    "Use TIGHT spacing: compact and information-dense, reducing standard padding by 20%. Feels editorial and efficient.",
    "Use standard comfortable spacing as described in the archetype."
  ];

  const imagePlacement = [
    "If a product image exists, place it ABOVE the hero section, full-width, edge-to-edge with zero padding.",
    "If a product image exists, place it INSIDE the hero section with 20px side padding and no top/bottom padding against section edge.",
    "If a product image exists, place it BETWEEN the hero and body sections as a visual separator."
  ];

  /* CTA style override (archetype default can be overridden) */
  const ctaStyles = [
    "Use the archetype's default CTA style.",
    "Override CTA to be a SOLID FILLED button: PRIMARY bg, white/light text, bold, no border-radius or minimal radius.",
    "Override CTA to be a GHOST/OUTLINE button: transparent bg, 2px solid PRIMARY border, PRIMARY text, uppercase tracked.",
    "Override CTA to be an UNDERLINED TEXT LINK: no button shape, just text in PRIMARY with a 2px bottom border, uppercase, tracked."
  ];

  /* Structural axes */
  const moduleInstructions = modules.length > 0
    ? [
        "OPTIONAL CONTENT MODULES — include these between body and CTA if they fit the subject matter. Skip any that feel forced:",
        ...modules.map((m) => `\n${m.name.toUpperCase()}:\n${m.instruction}`)
      ].join("\n")
    : "No additional content modules for this generation. Keep the structure clean: header, hero, body, CTA, footer.";

  /* Tonal axes */
  const copyVoices = [
    "Write copy like a private note from an expert insider: warm, knowing, slightly conspiratorial. As if sharing a secret find.",
    "Write copy like a sharp magazine review: opinionated, concise, authoritative. Every sentence has a point of view.",
    "Write copy like a friend genuinely recommending something: casual, enthusiastic, no marketing jargon. Real human voice.",
    "Write copy like a museum placard: factual, precise, understated. Let the subject speak for itself through carefully chosen details.",
    "Write copy like a luxury catalog: restrained, evocative, every word deliberate. Implication over exclamation.",
    "Write copy like a passionate maker telling you why they created this: personal, story-driven, authentic conviction."
  ];

  const ctaPhrasing = [
    "CTA text should use action verb phrasing (e.g. 'Order Now', 'Get Started', 'Shop the Collection', 'Book Your Seat').",
    "CTA text should use curiosity phrasing (e.g. 'See Inside', 'Discover More', 'Explore', 'Learn the Story').",
    "CTA text should use benefit phrasing (e.g. 'Save 30% Today', 'Start Free', 'Claim Your Spot', 'Get Yours').",
    "CTA text should use simple direct phrasing (e.g. 'Buy', 'View', 'Read', 'Go'). One or two words max."
  ];

  /* Typographic axes */
  const fontEmphasis = [
    "Lean SERIF-DOMINANT: use Georgia for both headlines and body text. Sans-serif only for tiny labels and CTA text.",
    "Lean SANS-DOMINANT: use Arial/Helvetica for everything including headlines. Georgia only for one accent element (a subtitle or pull quote).",
    "Use MIXED pairing as the archetype suggests: serif for headlines, sans for body. Standard approach."
  ];

  const lines = [
    `Hero text alignment: ${pick(heroAlignments)}.`,
    pick(heroSizes),
    pick(spacingMoods),
    pick(imagePlacement),
    pick(ctaStyles),
    "",
    pick(copyVoices),
    pick(ctaPhrasing),
    "",
    pick(fontEmphasis),
    "",
    moduleInstructions
  ];

  return lines.join("\n");
}

export { archetypes, contentModules };
