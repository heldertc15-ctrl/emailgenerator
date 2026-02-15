import type { BrandColors } from "@/lib/palettes";
import {
  pickArchetype,
  generateVariations,
  type EmailArchetype
} from "@/lib/email-archetypes";

/* ── Public types ──────────────────────────────────────── */

type ImageInput = {
  url: string;
  type: string;
};

export type RecommendedPalette = {
  name: string;
  rationale: string;
  colors: BrandColors;
};

export type GeneratedEmailContent = {
  subjectLine: string;
  preheader: string;
  headline: string;
  body: string;
  ctaLabel: string;
  ctaUrl: string;
};

export type AgentGenerationResult = {
  recommendedPalettes: RecommendedPalette[];
  selectedPalette: BrandColors;
  selectedPaletteName: string;
  selectedPaletteRationale: string;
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

/* ── Prompt: planner (archetype-aware) ─────────────────── */

function buildPlannerSystemPrompt(archetype: EmailArchetype): string {
  return `You are an expert email marketing strategist and brand designer.

DESIGN ARCHETYPE FOR THIS EMAIL: "${archetype.name}"
${archetype.designBrief}

Your job: analyze the user's campaign goal and any image references, then produce:
1. Five recommended color palettes — each specifically suited to the "${archetype.name}" archetype. They must feel different from each other but ALL must work within this archetype's aesthetic.
2. A selectedPaletteIndex (0-4) for your top pick.
3. Conversion-optimized email copy: punchy subject line, preheader, headline (max 8 words), body (2-3 sentences max), CTA label (2-4 words), and CTA URL placeholder.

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
  "generatedContent": {
    "subjectLine": "string",
    "preheader": "string",
    "headline": "string",
    "body": "string",
    "ctaLabel": "string",
    "ctaUrl": "https://example.com"
  }
}

Rules:
- Exactly 5 palettes, each with a distinct mood name (not generic like "Palette 1").
- primary = CTA/accent. secondary = hero/highlights. background = outer wrapper. text = body copy.
- Minimum 4.5:1 contrast ratio for text↔background and CTA text↔primary.
- Copy must match the tone implied by the "${archetype.name}" aesthetic and the user's campaign goal.`;
}

/* ── Prompt: HTML builder (archetype-aware) ────────────── */

function buildHtmlSystemPrompt(
  archetype: EmailArchetype,
  variations: string
): string {
  return `You are a senior email developer who builds production-grade promotional emails.
Each email you build must be visually distinctive and intentionally designed.

━━━ TECHNICAL RULES (non-negotiable) ━━━
- 600px centered table-based layout. No div layout.
- Inline CSS on every element. One <style> block allowed ONLY for @media max-width:600px.
- No JavaScript, no external CSS, no web fonts, no CSS variables.
- Font stack: Georgia, 'Times New Roman', serif for serif contexts; Arial, Helvetica, sans-serif for sans contexts.
- No flexbox, no grid, no clip-path, no position:absolute/fixed, no pseudo-elements.
- All images: explicit width + height + alt + display:block.
- Include hidden preheader near top (display:none; max-height:0; overflow:hidden).
- Include {{unsubscribe_link}} in footer.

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
- PRIMARY → CTA buttons/links, header accents, emphasis borders
- SECONDARY → hero section background, highlight strips, secondary accents
- BACKGROUND → outer email wrapper/body background
- TEXT → main body copy color, dark section backgrounds where specified

━━━ QUALITY STANDARDS ━━━
- This must look hand-designed, not generated from a generic template.
- Follow the archetype blueprint PRECISELY — section by section, pixel by pixel.
- Total HTML: 3000–6000 characters. Clean, semantic, no bloat.
- Every section must have correct padding as specified in the blueprint.
- Test yourself: would this email win an award on ReallyGoodEmails.com?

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

  return {
    subjectLine,
    preheader,
    headline,
    body,
    ctaLabel,
    ctaUrl:
      ctaUrl && /^https?:\/\//i.test(ctaUrl) ? ctaUrl : "https://example.com"
  };
}

/* ── Public API ────────────────────────────────────────── */

/**
 * Simple single-shot HTML generation (random archetype).
 */
export async function generateWithAI(
  userPrompt: string
): Promise<string | null> {
  const archetype = pickArchetype();
  const variations = generateVariations();

  const result = await requestOpenAI({
    system: buildHtmlSystemPrompt(archetype, variations),
    userContent: userPrompt,
    temperature: 0.6,
    maxCompletionTokens: 6000
  });

  return result ? stripCodeFences(result) : null;
}

/**
 * Full two-step agent: planner → HTML builder.
 * Picks a random archetype + micro-variations per call.
 */
export async function generateEmailWithAgent(
  prompt: string,
  images: ImageInput[]
): Promise<AgentGenerationResult | null> {
  const archetype = pickArchetype();
  const variations = generateVariations();

  console.info(
    `[ai] archetype="${archetype.name}" | variations generated`
  );

  const imageLines =
    images.length > 0
      ? images.map((img) => `- ${img.type}: ${img.url}`).join("\n")
      : "- none";

  /* ── Step 1: Plan palette + copy ─────────────────────── */

  const plannerPrompt = `Campaign goal:\n${prompt}\n\nImage references:\n${imageLines}`;

  const plannerText = await requestOpenAI({
    system: buildPlannerSystemPrompt(archetype),
    userContent: buildVisionContent(plannerPrompt, images),
    temperature: 0.5,
    maxCompletionTokens: 3000
  });

  if (!plannerText) return null;

  let plannerData: {
    recommendedPalettes?: RecommendedPalette[];
    selectedPaletteIndex?: number;
    generatedContent?: Partial<GeneratedEmailContent>;
  };

  try {
    plannerData = JSON.parse(stripCodeFences(plannerText));
  } catch (err) {
    console.error("[ai] Failed to parse planner JSON:", err);
    return null;
  }

  const palettes = (plannerData.recommendedPalettes ?? [])
    .map(normalizePalette)
    .filter((p): p is RecommendedPalette => p !== null);

  const content = normalizeContent(plannerData.generatedContent);

  if (palettes.length < 3 || !content) {
    console.warn(
      `[ai] Planner incomplete: ${palettes.length} palettes, content=${!!content}`
    );
    return null;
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

COLOR PALETTE — "${chosen.name}":
- PRIMARY (CTA, header accents, emphasis): ${chosen.colors.primary}
- SECONDARY (hero bg, highlights): ${chosen.colors.secondary}
- BACKGROUND (outer wrapper): ${chosen.colors.background}
- TEXT (body copy, dark sections): ${chosen.colors.text}

Palette rationale: ${chosen.rationale}

EMAIL COPY:
- Subject: ${content.subjectLine}
- Preheader: ${content.preheader}
- Headline: ${content.headline}
- Body: ${content.body}
- CTA Label: ${content.ctaLabel}
- CTA URL: ${content.ctaUrl}

CRITICAL: Follow the "${archetype.name}" blueprint in your system instructions section-by-section. Do NOT fall back to generic email patterns.

Return only the complete HTML.`;

  const rawHtml = await requestOpenAI({
    system: buildHtmlSystemPrompt(archetype, variations),
    userContent: htmlPrompt,
    temperature: 0.6,
    maxCompletionTokens: 6000
  });

  if (!rawHtml) return null;

  return {
    recommendedPalettes: palettes,
    selectedPalette: chosen.colors,
    selectedPaletteName: chosen.name,
    selectedPaletteRationale: chosen.rationale,
    generatedContent: content,
    archetype: archetype.id,
    html: stripCodeFences(rawHtml)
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
    maxCompletionTokens: 6000
  });

  return result ? stripCodeFences(result) : null;
}