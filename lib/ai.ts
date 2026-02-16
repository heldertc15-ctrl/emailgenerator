import type { BrandColors } from "@/lib/palettes";
import {
  pickArchetype,
  pickContentModules,
  generateVariations,
  type EmailArchetype,
  type ContentModule
} from "@/lib/email-archetypes";

/* ── Public types ──────────────────────────────────────── */

type ImageInput = {
  url: string;
  type: string;
  source?: "cloud" | "local" | "generated";
};

export type RecommendedPalette = {
  name: string;
  rationale: string;
  colors: BrandColors;
};

export type DetailSection = {
  label: string;
  content: string;
};

export type GeneratedEmailContent = {
  subjectLine: string;
  preheader: string;
  headline: string;
  heroSubtitle: string;
  body: string;
  detailSections: DetailSection[];
  ctaLabel: string;
  ctaUrl: string;
  closingLine: string;
};

export type ContentPlan = {
  campaignAngle: string;
  targetReader: string;
  corePromise: string;
  proofPoints: string[];
  toneWords: string[];
  ctaStrategy: string;
  avoidPhrases: string[];
};

export type AgentGenerationResult = {
  recommendedPalettes: RecommendedPalette[];
  selectedPalette: BrandColors;
  selectedPaletteName: string;
  selectedPaletteRationale: string;
  contentPlan: ContentPlan;
  generatedContent: GeneratedEmailContent;
  archetype: string;
  html: string;
};

/* ── OpenAI transport ──────────────────────────────────── */

type MessageContent =
  | string
  | Array<
      | { type: "text"; text: string }
      | { type: "image_url"; image_url: { url: string } }
    >;

interface RequestOptions {
  system: string;
  userContent: MessageContent;
  temperature?: number;
  maxCompletionTokens?: number;
}

function getOpenAIConfig() {
  const apiKey = process.env.OPENAI_API_KEY;
  const preferredModel = process.env.OPENAI_MODEL ?? "gpt-5.1";
  const fallbackModel = process.env.OPENAI_FALLBACK_MODEL?.trim() || null;
  const project = process.env.OPENAI_PROJECT;
  const organization = process.env.OPENAI_ORGANIZATION;
  return { apiKey, preferredModel, fallbackModel, project, organization };
}

async function callModel(
  model: string,
  options: RequestOptions
): Promise<string | null> {
  const { apiKey, project, organization } = getOpenAIConfig();

  const headers: Record<string, string> = {
    "content-type": "application/json",
    authorization: `Bearer ${apiKey}`
  };
  if (project) headers["OpenAI-Project"] = project;
  if (organization) headers["OpenAI-Organization"] = organization;

  console.info(`[ai] OpenAI request → model=${model}`);

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers,
    body: JSON.stringify({
      model,
      temperature: options.temperature ?? 0.3,
      max_completion_tokens: options.maxCompletionTokens ?? 4096,
      messages: [
        { role: "system", content: options.system },
        { role: "user", content: options.userContent }
      ]
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error(
      `[ai] OpenAI failed. model=${model} status=${response.status} body=${errorBody}`
    );
    throw new Error(`OpenAI ${response.status}: ${errorBody.slice(0, 200)}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) console.warn("[ai] OpenAI returned empty content.");
  return text || null;
}

async function requestOpenAI(options: RequestOptions): Promise<string | null> {
  const { apiKey, preferredModel, fallbackModel } = getOpenAIConfig();

  if (!apiKey) {
    console.warn("[ai] OPENAI_API_KEY missing — returning null.");
    return null;
  }

  try {
    return await callModel(preferredModel, options);
  } catch (primaryError) {
    if (fallbackModel && fallbackModel !== preferredModel) {
      console.warn(`[ai] Retrying with fallback model=${fallbackModel}`);
      return callModel(fallbackModel, options);
    }
    throw primaryError;
  }
}

/* ── Multimodal content builder ────────────────────────── */

function buildVisionContent(
  textPrompt: string,
  images: ImageInput[]
): MessageContent {
  const publicImages = images.filter((img) => /^https?:\/\//i.test(img.url));
  if (publicImages.length === 0) return textPrompt;

  const parts: Array<
    | { type: "text"; text: string }
    | { type: "image_url"; image_url: { url: string } }
  > = [{ type: "text", text: textPrompt }];

  for (const img of publicImages) {
    parts.push({ type: "text", text: `[${img.type} image]` });
    parts.push({ type: "image_url", image_url: { url: img.url } });
  }

  return parts;
}

function toPublicHttpUrl(url: string | undefined): string {
  if (!url) return "";
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : "";
}

/* ── Prompt complexity detection ──────────────────────── */

type PromptComplexity = "minimal" | "standard" | "detailed";

function assessPromptComplexity(prompt: string): PromptComplexity {
  const words = prompt.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // Count distinct fact-like details: numbers, percentages, prices, dates, proper nouns
  const factPatterns = /\d+%|\$[\d,.]+|€[\d,.]+|£[\d,.]+|\d{1,2}\/\d{1,2}|\b\d{4}\b|\d+\s*(oz|ml|mg|kg|lb|mm|cm|in|ft|gb|tb|mph|hp)\b/gi;
  const factCount = (prompt.match(factPatterns) || []).length;

  if (wordCount >= 80 || (wordCount >= 50 && factCount >= 3)) return "detailed";
  if (wordCount >= 30 || factCount >= 2) return "standard";
  return "minimal";
}

/* ── Prompt: planner (archetype-aware) ─────────────────── */

function buildPlannerSystemPrompt(archetype: EmailArchetype, complexity: PromptComplexity): string {
  const bodyInstruction = {
    minimal: "1-2 concise sentences — do NOT pad with filler",
    standard: "2-3 sentences of evocative editorial copy using concrete facts from proofPoints",
    detailed: "2-3 sentences of evocative editorial copy using concrete facts from proofPoints"
  }[complexity];

  const detailSectionInstruction = {
    minimal: "0-1 sections only — omit if the user provided little detail",
    standard: "0-2 sections",
    detailed: "0-3 sections"
  }[complexity];

  const proofPointsRule = {
    minimal: "Include only facts actually stated by the user. Do NOT invent, fabricate, or pad with generic marketing details. If the user gave few facts, use few facts.",
    standard: "Include concrete facts from contentPlan.proofPoints when available. Do not fabricate facts the user did not provide.",
    detailed: "generatedContent.body must include at least 3 distinct concrete facts from contentPlan.proofPoints if facts are present."
  }[complexity];

  const brevityGuardrail = complexity === "minimal"
    ? "\n\nIMPORTANT — SHORT BRIEF DETECTED: The user's input is brief. Keep the email proportionally short and punchy. Do NOT pad with invented details, generic marketing copy, or filler content. A concise email is better than a padded one. Omit heroSubtitle and closingLine if there is nothing substantive to say."
    : complexity === "standard"
      ? "\n\nNote: Only use facts actually provided by the user. Do not fabricate details to fill space."
      : "";
  return `You are an expert email marketing strategist and brand designer.

DESIGN ARCHETYPE FOR THIS EMAIL: "${archetype.name}"
${archetype.designBrief}

Your job: analyze the user's campaign goal and any image references, then produce:
1. Five recommended color palettes — each specifically suited to the "${archetype.name}" archetype. They must feel radically different in vibe, not minor shade variations.
2. A selectedPaletteIndex (0-4) for your top pick.
3. A structured contentPlan with concrete campaign facts and messaging strategy.
4. Conversion-optimized email copy: subject line, preheader, headline, hero subtitle, body (${bodyInstruction}), detail sections (${detailSectionInstruction}), CTA, and a closing line.

PALETTE GUIDANCE FOR THIS ARCHETYPE:
${archetype.texture}

Return valid JSON only (no markdown fences, no commentary):

{
  "recommendedPalettes": [
    {
      "name": "string",
      "rationale": "string",
      "colors": {
        "primary": "#RRGGBB",
        "secondary": "#RRGGBB",
        "background": "#RRGGBB",
        "text": "#RRGGBB"
      }
    }
  ],
  "selectedPaletteIndex": 0,
  "contentPlan": {
    "campaignAngle": "string",
    "targetReader": "string",
    "corePromise": "string",
    "proofPoints": ["string"],
    "toneWords": ["string"],
    "ctaStrategy": "string",
    "avoidPhrases": ["string"]
  },
  "generatedContent": {
    "subjectLine": "string",
    "preheader": "string — include sensory or emotional hook, not just facts",
    "headline": "string — max 8 words, punchy",
    "heroSubtitle": "string — 1-2 lines expanding on the headline with key facts, can use line breaks",
    "body": "string — ${bodyInstruction}",
    "detailSections": [
      {"label": "string — short category label adapted to the subject", "content": "string — 2-3 sentences of descriptive content"}
    ],
    "ctaLabel": "string — 2-4 words",
    "ctaUrl": "https://example.com",
    "closingLine": "string — price, availability, or key takeaway in a single short line"
  }
}

Rules:
- Exactly 5 palettes, each with a distinct mood name (not generic like "Palette 1").
- The 5 palettes MUST map to five different vibes:
  1) Clean Minimal
  2) Warm Editorial
  3) Bold Pop
  4) Luxe Dark
  5) Natural Organic
- If a generated product image is provided, treat it as the primary visual source for color and tone decisions.
- primary = CTA/accent. secondary = hero/highlights. background = outer wrapper. text = body copy.
- Minimum 4.5:1 contrast ratio for text↔background and CTA text↔primary.
- Use concrete details from the user prompt when available (product name, region, grape blend, price, producer/importer, deadlines, specifications, dimensions, features).
- ${proofPointsRule}
- detailSections: generate ${detailSectionInstruction}. Labels MUST be adapted to the specific subject matter (NOT generic like "Details"/"Info"). For wine: "In the Glass"/"At the Table". For cars: "Performance"/"Design". For tech: "Specs"/"Experience". For travel: "The Destination"/"Your Stay". Be creative and specific to the actual product/service.
- heroSubtitle should complement the headline with structured facts (blend percentages, specs, origin, etc).
- closingLine is a single short line for below the CTA (price point, availability, shipping info, etc).
- Avoid robotic marketing cliches, repeated sentence structures, and generic filler.
- Copy must match the tone implied by the "${archetype.name}" aesthetic and the user's campaign goal.${brevityGuardrail}`;
}

function buildPaletteRemixSystemPrompt(archetype: EmailArchetype): string {
  return `You are a brand color strategist. Create 5 highly distinct palette vibes for an email in the "${archetype.name}" archetype.

Return valid JSON only:
{
  "recommendedPalettes": [
    {
      "name": "string",
      "rationale": "string",
      "colors": {
        "primary": "#RRGGBB",
        "secondary": "#RRGGBB",
        "background": "#RRGGBB",
        "text": "#RRGGBB"
      }
    }
  ],
  "selectedPaletteIndex": 0
}

Hard constraints:
- Exactly 5 palettes.
- Vibes in order:
  1) Clean Minimal
  2) Warm Editorial
  3) Bold Pop
  4) Luxe Dark
  5) Natural Organic
- Backgrounds must not cluster near the same lightness. Include both a dark and a light theme.
- Keep contrast accessible (text/background and CTA/text).`;
}

/* ── Prompt: HTML builder (archetype-aware) ────────────── */

function buildHtmlSystemPrompt(
  archetype: EmailArchetype,
  variations: string,
  complexity: PromptComplexity = "detailed"
): string {
  const htmlLengthTarget = {
    minimal: "2000–4000",
    standard: "3000–5500",
    detailed: "3500–7000"
  }[complexity];
  return `You are a senior email developer who builds production-grade promotional emails.
Each email you build must be visually distinctive and intentionally designed.
The subject matter varies wildly (wine, cars, planets, SaaS, fashion, food, events, etc.) — adapt EVERYTHING to fit the specific topic.

━━━ TECHNICAL RULES (non-negotiable) ━━━
- 600px centered table-based layout. No div layout.
- Inline CSS on every element. One <style> block allowed ONLY for @media max-width:600px.
- No JavaScript, no external CSS, no web fonts, no CSS variables.
- Font stack: Georgia, 'Times New Roman', serif for serif contexts; Arial, Helvetica, sans-serif for sans contexts.
- No flexbox, no grid, no clip-path, no position:absolute/fixed, no pseudo-elements.
- All images: explicit width + height + alt text (descriptive, not "Product image") + display:block.
- Include hidden preheader near top (display:none; max-height:0; overflow:hidden).
- Include {{unsubscribe_link}} in footer. Include {{preferences_link}} for manage preferences.
- Every <table> MUST have role="presentation" attribute.

━━━ EMAIL CLIENT COMPATIBILITY ━━━
- Add xmlns="http://www.w3.org/1999/xhtml" to the <html> tag.
- Add <!--[if mso]><style type="text/css">body,table,td{font-family:Arial,Helvetica,sans-serif;}</style><![endif]--> in <head>.
- Add -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; to <body> style.
- Use HTML entities for all special characters in text content: &rsquo; &lsquo; &ldquo; &rdquo; &mdash; &ndash; &bull; &middot; &#37; &#8212; — NEVER use straight quotes or plain hyphens as dashes in prose.

━━━ DESIGN ARCHETYPE: "${archetype.name}" ━━━
${archetype.designBrief}

━━━ SECTION-BY-SECTION BLUEPRINT ━━━
${archetype.blueprint}

━━━ TYPOGRAPHY RULES ━━━
${archetype.typography}

━━━ TEXTURE & DECORATION ━━━
${archetype.texture}

━━━ MICRO-VARIATIONS FOR THIS GENERATION ━━━
${variations}

━━━ COLOR APPLICATION ━━━
- PRIMARY → CTA buttons/links, header accents, emphasis borders, section labels
- SECONDARY → hero section background, highlight strips, secondary accents
- BACKGROUND → outer email wrapper/body background
- TEXT → main body copy color, dark section backgrounds where specified
- For muted/secondary text, use rgba() notation (e.g. rgba(247,241,231,0.72) or rgba(26,23,20,0.55)) instead of flat hex. This creates better visual hierarchy.
- Derive all intermediate colors from the four palette colors using rgba opacity. Do not invent new hex values.

━━━ QUALITY STANDARDS ━━━
- This must look hand-designed, not generated from a generic template.
- Follow the archetype blueprint PRECISELY — section by section, pixel by pixel.
- Total HTML: ${htmlLengthTarget} characters. Clean, semantic, no bloat.
- Every section must have correct padding as specified in the blueprint.
- Content sections (detail panels, features, stats) must have labels/headers that are SPECIFIC to the subject matter — never generic.
- Test yourself: would this email win an award on ReallyGoodEmails.com?

━━━ QUALITY REFERENCE (study this pattern) ━━━
This snippet shows the level of HTML polish expected. Note: role="presentation", rgba() for muted text, HTML entities, MSO conditionals, responsive classes:

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
    <td style="font-family: Georgia, 'Times New Roman', serif; font-size: 15px; line-height: 24px; color: rgba(247,241,231,0.65); text-align: center; font-style: italic;">
      85&#37; Loureiro. 15&#37; Alvarinho.<br>
      Crafted by Barcos Wines. Imported by DOC.
    </td>
  </tr>
</table>
<!-- Two-column detail panel -->
<table role="presentation" class="detail-table" width="480" cellpadding="0" cellspacing="0" border="0" align="center" style="width:480px; max-width:480px;">
  <tr>
    <td class="detail-cell" width="50%" valign="top" style="padding: 0 16px 0 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td style="font-family: Arial, sans-serif; font-size: 9px; color: #C4A95A; letter-spacing: 3px; text-transform: uppercase; padding-bottom: 12px;">In the Glass</td></tr>
        <tr><td style="font-family: Georgia, serif; font-size: 14px; line-height: 1.7; color: rgba(247,241,231,0.62);">White peach and nectarine up front, threaded with orange blossom and a faint herbal note.</td></tr>
      </table>
    </td>
    <td class="detail-cell" width="50%" valign="top" style="padding: 0 0 0 16px; border-left: 1px solid rgba(255,255,255,0.06);">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td style="font-family: Arial, sans-serif; font-size: 9px; color: #C4A95A; letter-spacing: 3px; text-transform: uppercase; padding-bottom: 12px; padding-left: 16px;">At the Table</td></tr>
        <tr><td style="font-family: Georgia, serif; font-size: 14px; line-height: 1.7; color: rgba(247,241,231,0.62); padding-left: 16px;">Grilled sardines with lemon. A sharp goat cheese with honey. Or simply on its own, cold, on a warm evening.</td></tr>
      </table>
    </td>
  </tr>
</table>

NOTE: The above is an EXAMPLE for a wine email. You MUST adapt all labels, content, and structure to match the ACTUAL subject matter of the campaign.

Return ONLY the complete HTML document starting with <!DOCTYPE html>.`;
}

/* ── Prompt: refinement ────────────────────────────────── */

const refineSystemPrompt = `You are a senior email developer. The user will provide existing email HTML and a change request.

Apply the requested change while preserving:
- The existing table-based structure and inline CSS approach
- All color palette choices unless explicitly asked to change colors
- The overall design archetype, proportions, and layout personality
- All technical constraints (inline CSS, table layout, 600px width)

If the change is about tone, adjust the copy without altering structure.
If the change is about layout, preserve the color palette and typography.
Keep the same overall "feel" — don't regress to generic templates.

Return ONLY the updated complete HTML starting with <!DOCTYPE html>. No commentary.`;

/* ── Validation helpers ────────────────────────────────── */

function stripCodeFences(input: string): string {
  const trimmed = input.trim();
  if (!trimmed.startsWith("```")) return trimmed;
  return trimmed
    .replace(/^```(?:json|html)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

function isHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

function normalizePalette(
  raw: RecommendedPalette
): RecommendedPalette | null {
  const c = raw.colors;
  if (
    !c ||
    !isHexColor(c.primary) ||
    !isHexColor(c.secondary) ||
    !isHexColor(c.background) ||
    !isHexColor(c.text)
  ) {
    return null;
  }

  return {
    name: raw.name?.trim() || "Recommended",
    rationale:
      raw.rationale?.trim() || "Balanced palette for promotional clarity.",
    colors: {
      primary: c.primary.toUpperCase(),
      secondary: c.secondary.toUpperCase(),
      background: c.background.toUpperCase(),
      text: c.text.toUpperCase()
    }
  };
}

function normalizeContent(
  raw: Partial<GeneratedEmailContent> | undefined
): GeneratedEmailContent | null {
  if (!raw) return null;

  const subjectLine = raw.subjectLine?.trim();
  const preheader = raw.preheader?.trim();
  const headline = raw.headline?.trim();
  const body = raw.body?.trim();
  const ctaLabel = raw.ctaLabel?.trim();
  const ctaUrl = raw.ctaUrl?.trim();

  if (!subjectLine || !preheader || !headline || !body || !ctaLabel) {
    return null;
  }

  const heroSubtitle = raw.heroSubtitle?.trim() || "";
  const closingLine = raw.closingLine?.trim() || "";

  const detailSections: DetailSection[] = Array.isArray(raw.detailSections)
    ? raw.detailSections
        .filter(
          (s): s is DetailSection =>
            typeof s === "object" &&
            s !== null &&
            typeof s.label === "string" &&
            typeof s.content === "string" &&
            s.label.trim().length > 0 &&
            s.content.trim().length > 0
        )
        .map((s) => ({ label: s.label.trim(), content: s.content.trim() }))
    : [];

  return {
    subjectLine,
    preheader,
    headline,
    heroSubtitle,
    body,
    detailSections,
    ctaLabel,
    ctaUrl:
      ctaUrl && /^https?:\/\//i.test(ctaUrl) ? ctaUrl : "https://example.com",
    closingLine
  };
}

/* ── Post-processing polish ────────────────────────────── */

function polishHtml(html: string): string {
  let result = html;

  // Add role="presentation" to tables that don't have it
  result = result.replace(/<table(?![^>]*role\s*=)/gi, '<table role="presentation"');

  // Add xmlns if not present
  if (!result.includes("xmlns=")) {
    result = result.replace(/<html(?![^>]*xmlns)/i, '<html xmlns="http://www.w3.org/1999/xhtml"');
  }

  // Add MSO conditional block if not present
  if (!result.includes("<!--[if mso]>")) {
    result = result.replace(
      /<\/head>/i,
      `  <!--[if mso]>\n  <style type="text/css">\n    body, table, td { font-family: Arial, Helvetica, sans-serif; }\n  </style>\n  <![endif]-->\n</head>`
    );
  }

  // Add text-size-adjust to body if not present
  if (!result.includes("text-size-adjust")) {
    result = result.replace(
      /<body([^>]*)style="([^"]*)"/i,
      '<body$1style="$2 -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%;"'
    );
  }

  // Ensure Content-Type meta is present
  if (!result.includes("Content-Type")) {
    result = result.replace(
      /<meta\s+charset="UTF-8"\s*\/?>/i,
      '<meta charset="UTF-8">\n  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">'
    );
  }

  return result;
}

/* ── Public API ────────────────────────────────────────── */

/**
 * Simple single-shot HTML generation (random archetype).
 */
export async function generateWithAI(
  userPrompt: string
): Promise<string | null> {
  const archetype = pickArchetype();
  const modules = pickContentModules();
  const variations = generateVariations(modules);

  const result = await requestOpenAI({
    system: buildHtmlSystemPrompt(archetype, variations),
    userContent: userPrompt,
    temperature: 0.6,
    maxCompletionTokens: 7000
  });

  if (!result) return null;
  return polishHtml(stripCodeFences(result));
}

/**
 * Full two-step agent: planner → HTML builder.
 * Picks a random archetype + micro-variations per call.
 */
export async function generateEmailWithAgent(
  prompt: string,
  images: ImageInput[]
): Promise<AgentGenerationResult | null> {
  const complexity = assessPromptComplexity(prompt);
  const archetype = pickArchetype();

  const moduleCount = {
    minimal: Math.random() < 0.5 ? 0 : 1,
    standard: Math.random() < 0.4 ? 1 : 2,
    detailed: undefined // default behavior (1-3)
  }[complexity];
  const modules = pickContentModules(moduleCount);
  const variations = generateVariations(modules);

  console.info(
    `[ai] complexity="${complexity}" archetype="${archetype.name}" | modules=${modules.map((m) => m.id).join(",") || "none"} | variations generated`
  );

  const generatedProductImage = images.find(
    (img) => img.type === "product" && img.source === "generated"
  );
  const orderedImages =
    generatedProductImage
      ? [
          generatedProductImage,
          ...images.filter((img) => img !== generatedProductImage)
        ]
      : images;

  const imageReferenceLines =
    orderedImages.length > 0
      ? orderedImages
          .map((img) => {
            const isPublicUrl = /^https?:\/\//i.test(img.url);
            const label =
              img.type === "product" && img.source === "generated"
                ? "generated product (primary)"
                : img.type;
            return isPublicUrl
              ? `- ${label}: ${img.url}`
              : `- ${label}: [non-public image reference provided]`;
          })
          .join("\n")
      : "- none";

  const imageLines =
    imageReferenceLines;
  const productImageUrl = toPublicHttpUrl(
    images.find((img) => img.type === "product")?.url
  );
  const logoImageUrl = toPublicHttpUrl(
    images.find((img) => img.type === "logo")?.url
  );

  /* ── Step 1: Plan palette + copy ─────────────────────── */

  const plannerPrompt = `Campaign goal:\n${prompt}\n\nImage references:\n${imageLines}\n\nDesign intent:\n- Use the generated product image (if present) as the main visual anchor for color direction and email mood.\n- Build five palette options with clearly different vibes.`;

  const plannerText = await requestOpenAI({
    system: buildPlannerSystemPrompt(archetype, complexity),
    userContent: buildVisionContent(plannerPrompt, orderedImages),
    temperature: 0.5,
    maxCompletionTokens: 3000
  });

  if (!plannerText) return null;

  let plannerData: {
    recommendedPalettes?: RecommendedPalette[];
    selectedPaletteIndex?: number;
    contentPlan?: Partial<ContentPlan>;
    generatedContent?: Partial<GeneratedEmailContent>;
  };

  try {
    plannerData = JSON.parse(stripCodeFences(plannerText));
  } catch (err) {
    console.error("[ai] Failed to parse planner JSON:", err);
    return null;
  }

  let palettes = (plannerData.recommendedPalettes ?? [])
    .map(normalizePalette)
    .filter((p): p is RecommendedPalette => p !== null);

  const contentPlan = normalizeContentPlan(plannerData.contentPlan);
  const content = normalizeContent(plannerData.generatedContent);

  if (palettes.length < 3 || !content || !contentPlan) {
    console.warn(
      `[ai] Planner incomplete: ${palettes.length} palettes, content=${!!content}, contentPlan=${!!contentPlan}`
    );
    return null;
  }

  if (!isPaletteSetDiverse(palettes)) {
    console.warn("[ai] Planner palettes too similar. Running remix pass.");
    const remixPrompt = [
      `Campaign goal:\n${prompt}`,
      "",
      `Image references:\n${imageLines}`,
      "",
      "Existing palettes (too similar, for context only):",
      JSON.stringify(palettes, null, 2),
      "",
      "Regenerate 5 palettes with clear vibe separation."
    ].join("\n");

    const remixText = await requestOpenAI({
      system: buildPaletteRemixSystemPrompt(archetype),
      userContent: buildVisionContent(remixPrompt, orderedImages),
      temperature: 0.6,
      maxCompletionTokens: 2200
    });

    if (remixText) {
      try {
        const remixData = JSON.parse(stripCodeFences(remixText)) as {
          recommendedPalettes?: RecommendedPalette[];
          selectedPaletteIndex?: number;
        };
        const remixedPalettes = (remixData.recommendedPalettes ?? [])
          .map(normalizePalette)
          .filter((p): p is RecommendedPalette => p !== null);
        if (remixedPalettes.length >= 5) {
          palettes = remixedPalettes;
          plannerData.selectedPaletteIndex = remixData.selectedPaletteIndex ?? 0;
        }
      } catch (err) {
        console.warn("[ai] Failed to parse remix palette JSON:", err);
      }
    }
  }

  const selectedIndex = Math.max(
    0,
    Math.min(palettes.length - 1, plannerData.selectedPaletteIndex ?? 0)
  );
  const chosen = palettes[selectedIndex];

  /* ── Step 2: Build HTML ──────────────────────────────── */

  const htmlPrompt = `Build a "${archetype.name}" archetype promotional email using this finalized strategy.

CAMPAIGN GOAL:
${prompt}

IMAGE REFERENCES:
${imageLines}

ASSET RULES:
- PRODUCT_IMAGE_URL: ${productImageUrl || "none"}
- LOGO_URL: ${logoImageUrl || "none"}
- If PRODUCT_IMAGE_URL is provided, include exactly one prominent product <img> using that URL verbatim in the final HTML.
- For product image rendering target, use width="600" height="400".
- If LOGO_URL is provided, include it near the top header area using that URL verbatim.
- Do not invent or replace provided asset URLs.

COLOR PALETTE — "${chosen.name}":
- PRIMARY (CTA, header accents, emphasis): ${chosen.colors.primary}
- SECONDARY (hero bg, highlights): ${chosen.colors.secondary}
- BACKGROUND (outer wrapper): ${chosen.colors.background}
- TEXT (body copy, dark sections): ${chosen.colors.text}

Palette rationale: ${chosen.rationale}

COPY PLAN:
- Campaign angle: ${contentPlan.campaignAngle}
- Target reader: ${contentPlan.targetReader}
- Core promise: ${contentPlan.corePromise}
- CTA strategy: ${contentPlan.ctaStrategy}
- Tone words: ${contentPlan.toneWords.join(", ") || "confident, vivid, human"}
- Proof points:
${contentPlan.proofPoints.length > 0 ? contentPlan.proofPoints.map((point) => `  - ${point}`).join("\n") : "  - none provided"}
- Avoid phrases:
${contentPlan.avoidPhrases.length > 0 ? contentPlan.avoidPhrases.map((phrase) => `  - ${phrase}`).join("\n") : "  - none specified"}

EMAIL COPY:
- Subject: ${content.subjectLine}
- Preheader: ${content.preheader}
- Headline: ${content.headline}
- Hero Subtitle: ${content.heroSubtitle || "(generate a fitting subtitle from the campaign details)"}
- Body: ${content.body}
- Detail Sections:
${content.detailSections.length > 0 ? content.detailSections.map((s) => `  [${s.label}]: ${s.content}`).join("\n") : "  (generate 1-2 detail sections adapted to the subject matter if content modules are requested)"}
- CTA Label: ${content.ctaLabel}
- CTA URL: ${content.ctaUrl}
- Closing Line: ${content.closingLine || "(generate a short closing line — price, availability, or key takeaway)"}

COPY QUALITY RULES:
- Keep voice human and specific, not generic.
- Vary sentence length and rhythm; avoid repetitive sentence openings.
- Use concrete product facts from the copy plan where possible.
- Do not use robotic cliches like "Don't miss out", "elevate your experience", or "for every occasion" unless explicitly requested.

CRITICAL: Follow the "${archetype.name}" blueprint in your system instructions section-by-section. Do NOT fall back to generic email patterns.

Return only the complete HTML.`;

  const rawHtml = await requestOpenAI({
    system: buildHtmlSystemPrompt(archetype, variations, complexity),
    userContent: htmlPrompt,
    temperature: 0.6,
    maxCompletionTokens: complexity === "minimal" ? 4500 : 7000
  });

  if (!rawHtml) return null;

  return {
    recommendedPalettes: palettes,
    selectedPalette: chosen.colors,
    selectedPaletteName: chosen.name,
    selectedPaletteRationale: chosen.rationale,
    contentPlan,
    generatedContent: content,
    archetype: archetype.id,
    html: polishHtml(stripCodeFences(rawHtml))
  };
}

/**
 * Refine existing email HTML with a user's change request.
 */
export async function refineEmail(
  currentHtml: string,
  changeRequest: string
): Promise<string | null> {
  const userContent = `CURRENT EMAIL HTML:\n\`\`\`html\n${currentHtml}\n\`\`\`\n\nREQUESTED CHANGE:\n${changeRequest}`;

  const result = await requestOpenAI({
    system: refineSystemPrompt,
    userContent,
    temperature: 0.3,
    maxCompletionTokens: 7000
  });

  return result ? polishHtml(stripCodeFences(result)) : null;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const value = hex.replace("#", "");
  if (value.length !== 6) return null;
  const num = Number.parseInt(value, 16);
  if (Number.isNaN(num)) return null;
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function normalizeContentPlan(raw: Partial<ContentPlan> | undefined): ContentPlan | null {
  if (!raw) return null;

  const campaignAngle = raw.campaignAngle?.trim();
  const targetReader = raw.targetReader?.trim();
  const corePromise = raw.corePromise?.trim();
  const ctaStrategy = raw.ctaStrategy?.trim();

  const proofPoints = Array.isArray(raw.proofPoints)
    ? raw.proofPoints.map((item) => item?.trim()).filter(Boolean)
    : [];
  const toneWords = Array.isArray(raw.toneWords)
    ? raw.toneWords.map((item) => item?.trim()).filter(Boolean)
    : [];
  const avoidPhrases = Array.isArray(raw.avoidPhrases)
    ? raw.avoidPhrases.map((item) => item?.trim()).filter(Boolean)
    : [];

  if (!campaignAngle || !targetReader || !corePromise || !ctaStrategy) {
    return null;
  }

  return {
    campaignAngle,
    targetReader,
    corePromise,
    proofPoints,
    toneWords: toneWords.slice(0, 6),
    ctaStrategy,
    avoidPhrases: avoidPhrases.slice(0, 8)
  };
}

function colorDistance(a: string, b: string): number {
  const rgbA = hexToRgb(a);
  const rgbB = hexToRgb(b);
  if (!rgbA || !rgbB) return 0;
  const dr = rgbA.r - rgbB.r;
  const dg = rgbA.g - rgbB.g;
  const db = rgbA.b - rgbB.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const toLinear = (channel: number) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const r = toLinear(rgb.r);
  const g = toLinear(rgb.g);
  const b = toLinear(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function isPaletteSetDiverse(palettes: RecommendedPalette[]): boolean {
  if (palettes.length < 5) return false;

  const primarySet = new Set(palettes.map((p) => p.colors.primary)).size;
  const backgroundSet = new Set(palettes.map((p) => p.colors.background)).size;

  const luminances = palettes.map((p) => relativeLuminance(p.colors.background));
  const hasDark = luminances.some((v) => v < 0.16);
  const hasLight = luminances.some((v) => v > 0.84);

  let strongPrimaryDiffPairs = 0;
  for (let i = 0; i < palettes.length; i += 1) {
    for (let j = i + 1; j < palettes.length; j += 1) {
      if (colorDistance(palettes[i].colors.primary, palettes[j].colors.primary) > 80) {
        strongPrimaryDiffPairs += 1;
      }
    }
  }

  return (
    primarySet >= 5 &&
    backgroundSet >= 4 &&
    hasDark &&
    hasLight &&
    strongPrimaryDiffPairs >= 6
  );
}
