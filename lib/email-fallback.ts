import { BrandColors } from "@/lib/palettes";
import type { GeneratedEmailContent, RecommendedPalette } from "@/lib/ai";

type ImageInput = {
  url: string;
  type: string;
};

const defaultCtaLabel = "Shop Now";

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function choosePaletteIndex(prompt: string, images: ImageInput[]): number {
  const seed = `${prompt}|${images.map((image) => image.url).join("|")}`;
  let hash = 0;
  for (const char of seed) {
    hash = (hash << 5) - hash + char.charCodeAt(0);
    hash |= 0;
  }
  return Math.abs(hash) % 5;
}

function buildFallbackContent(prompt: string): GeneratedEmailContent {
  const trimmedPrompt = prompt.trim() || "A new seasonal promotion";
  return {
    subjectLine: `New offer: ${trimmedPrompt.slice(0, 48)}`,
    preheader: "Fresh savings are live now. Shop before this offer ends.",
    headline: trimmedPrompt,
    heroSubtitle: "",
    body: "Discover this limited-time promotion, crafted to help you get the best value right now. Tap below to explore details and claim your offer.",
    detailSections: [],
    ctaLabel: defaultCtaLabel,
    ctaUrl: "https://example.com",
    closingLine: ""
  };
}

export function buildFallbackRecommendations(prompt: string, images: ImageInput[]): {
  recommendedPalettes: RecommendedPalette[];
  selectedPalette: RecommendedPalette;
  generatedContent: GeneratedEmailContent;
} {
  const recommendedPalettes: RecommendedPalette[] = [
    {
      name: "Sunset Pop",
      rationale: "Warm accents for urgency and promotional energy.",
      colors: { primary: "#FF6B35", secondary: "#FFC145", background: "#FFF9F5", text: "#2D2A26" }
    },
    {
      name: "Modern Fresh",
      rationale: "Clean greens and neutrals for organic, trustworthy branding.",
      colors: { primary: "#1F9D55", secondary: "#A3E635", background: "#F8FFF9", text: "#1F2937" }
    },
    {
      name: "Coastal Calm",
      rationale: "Cool blues for premium and professional positioning.",
      colors: { primary: "#2563EB", secondary: "#22D3EE", background: "#F7FBFF", text: "#0F172A" }
    },
    {
      name: "Bold Contrast",
      rationale: "High contrast look for stronger CTA visibility.",
      colors: { primary: "#111827", secondary: "#E11D48", background: "#FFFFFF", text: "#111827" }
    },
    {
      name: "Soft Boutique",
      rationale: "Muted tones for lifestyle and boutique product positioning.",
      colors: { primary: "#8B5CF6", secondary: "#F97316", background: "#FAFAFA", text: "#374151" }
    }
  ];

  const selectedPalette = recommendedPalettes[choosePaletteIndex(prompt, images)];
  const generatedContent = buildFallbackContent(prompt);

  return {
    recommendedPalettes,
    selectedPalette,
    generatedContent
  };
}

export function buildFallbackHtml(
  prompt: string,
  colors: BrandColors,
  images: ImageInput[],
  content?: GeneratedEmailContent
): string {
  const generatedContent = content ?? buildFallbackContent(prompt);
  const safeHeadline = escapeHtml(generatedContent.headline.trim() || prompt.trim() || "Your next promotion goes here.");
  const safeBody = escapeHtml(generatedContent.body.trim());
  const safeCtaLabel = escapeHtml(generatedContent.ctaLabel.trim() || defaultCtaLabel);
  const safeCtaUrl = escapeHtml(generatedContent.ctaUrl.trim() || "https://example.com");
  const safePreheader = escapeHtml(generatedContent.preheader.trim() || "A new offer from your business is waiting.");

  const logo = images.find((image) => image.type === "logo");
  const product = images.find((image) => image.type !== "logo");

  const logoBlock = logo
    ? `<tr><td align="center" style="padding: 24px 24px 8px;"><img src="${logo.url}" alt="Brand logo" width="120" style="display:block;border:0;max-width:120px;height:auto;"></td></tr>`
    : "";

  const productBlock = product
    ? `<tr><td align="center" style="padding: 0 24px 16px;"><img src="${product.url}" alt="Featured product" width="552" style="display:block;border:0;width:100%;max-width:552px;height:auto;border-radius:12px;"></td></tr>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(generatedContent.subjectLine)}</title>
  <style>
    @media only screen and (max-width: 620px) {
      .container { width: 100% !important; }
      .mobile-pad { padding-left: 16px !important; padding-right: 16px !important; }
      .hero-title { font-size: 28px !important; line-height: 34px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:${colors.background};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${safePreheader}</div>
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background:${colors.background};">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" class="container" width="600" border="0" cellspacing="0" cellpadding="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;">
          ${logoBlock}
          <tr>
            <td class="mobile-pad" style="padding:24px 36px 12px;font-family:Arial,Helvetica,sans-serif;color:${colors.text};">
              <p style="margin:0 0 8px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${colors.secondary};font-weight:bold;">Limited Time</p>
              <h1 class="hero-title" style="margin:0;font-size:36px;line-height:42px;color:${colors.primary};">${safeHeadline}</h1>
            </td>
          </tr>
          ${productBlock}
          <tr>
            <td class="mobile-pad" style="padding:0 36px 24px;font-family:Arial,Helvetica,sans-serif;color:${colors.text};font-size:16px;line-height:24px;">
              <p style="margin:0 0 20px;">${safeBody}</p>
              <table role="presentation" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td bgcolor="${colors.primary}" style="border-radius:8px;">
                    <a href="${safeCtaUrl}" style="display:inline-block;padding:14px 24px;font-family:Arial,Helvetica,sans-serif;font-size:16px;color:#ffffff;text-decoration:none;font-weight:bold;">${safeCtaLabel}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="mobile-pad" style="padding:12px 36px 28px;font-family:Arial,Helvetica,sans-serif;color:#6b7280;font-size:12px;line-height:18px;">
              <p style="margin:0;">You are receiving this email because you opted in to updates.</p>
              <p style="margin:8px 0 0;"><a href="{{unsubscribe_link}}" style="color:#6b7280;">Unsubscribe</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
