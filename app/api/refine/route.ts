import { NextResponse } from "next/server";
import { refineEmail } from "@/lib/ai";

type RefineRequest = {
  conversationId?: string;
  currentHtml?: string;
  refinement?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RefineRequest;
    const currentHtml = body.currentHtml?.trim();
    const refinement = body.refinement?.trim();

    if (!currentHtml || !refinement) {
      return NextResponse.json(
        { success: false, error: "currentHtml and refinement are required." },
        { status: 400 }
      );
    }

    const normalize = (value: string) => value.replace(/\s+/g, " ").trim();

    let aiHtml = await refineEmail(currentHtml, refinement);

    // If the first pass is effectively unchanged, retry once with stronger instruction.
    if (aiHtml && normalize(aiHtml) === normalize(currentHtml)) {
      aiHtml = await refineEmail(
        currentHtml,
        `${refinement}\n\nImportant: make the output visibly different and more polished while preserving compatibility.`
      );
    }

    if (!aiHtml) {
      return NextResponse.json(
        {
          success: false,
          error: "Refinement is currently unavailable. Please try again in a moment."
        },
        { status: 503 }
      );
    }

    if (normalize(aiHtml) === normalize(currentHtml)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "No visible changes were applied. Try a more specific request (for example: 'increase heading size, add more spacing, and darken CTA button')."
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      html: aiHtml,
      conversationId: body.conversationId ?? crypto.randomUUID()
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return NextResponse.json(
      { success: false, error: "Something went wrong while refining email.", detail: message },
      { status: 500 }
    );
  }
}
