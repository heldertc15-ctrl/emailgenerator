import { NextResponse } from "next/server";
import { generateEmailWithAgent } from "@/lib/ai";
import { buildFallbackHtml, buildFallbackRecommendations } from "@/lib/email-fallback";

type GenerateRequest = {
  prompt?: string;
  images?: Array<{ url: string; type: string }>;
  template?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GenerateRequest;
    const prompt = body.prompt?.trim();
    if (!prompt) {
      return NextResponse.json({ success: false, error: "Prompt is required." }, { status: 400 });
    }

    const images = Array.isArray(body.images) ? body.images : [];

    let aiResult = null;
    try {
      aiResult = await generateEmailWithAgent(prompt, images);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown AI error";
      console.error(`[api/generate] AI generation failed: ${message}`);
    }

    if (aiResult) {
      console.info(`[api/generate] Used OpenAI model=${process.env.OPENAI_MODEL ?? "gpt-5.1"}`);
      return NextResponse.json({
        success: true,
        html: aiResult.html,
        recommendedPalettes: aiResult.recommendedPalettes,
        selectedPalette: aiResult.selectedPalette,
        selectedPaletteName: aiResult.selectedPaletteName,
        selectedPaletteRationale: aiResult.selectedPaletteRationale,
        generatedContent: aiResult.generatedContent,
        meta: {
          provider: "openai",
          model: process.env.OPENAI_MODEL ?? "gpt-5.1",
          usedFallback: false
        },
        conversationId: crypto.randomUUID()
      });
    }

    console.warn("[api/generate] Falling back to local generator.");
    const fallback = buildFallbackRecommendations(prompt, images);
    const html = buildFallbackHtml(prompt, fallback.selectedPalette.colors, images, fallback.generatedContent);

    return NextResponse.json({
      success: true,
      html,
      recommendedPalettes: fallback.recommendedPalettes,
      selectedPalette: fallback.selectedPalette.colors,
      selectedPaletteName: fallback.selectedPalette.name,
      selectedPaletteRationale: fallback.selectedPalette.rationale,
      generatedContent: fallback.generatedContent,
      meta: {
        provider: "fallback",
        model: null,
        usedFallback: true
      },
      conversationId: crypto.randomUUID()
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return NextResponse.json(
      { success: false, error: "Something went wrong while generating email.", detail: message },
      { status: 500 }
    );
  }
}
