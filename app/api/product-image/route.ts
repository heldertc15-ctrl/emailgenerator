import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";

type OpenAIImageResponse = {
  data?: Array<{
    b64_json?: string;
    url?: string;
  }>;
};

type OpenAIChatResponse = {
  choices?: Array<{
    message?: {
      content?:
        | string
        | Array<{
            type?: string;
            text?: string;
          }>;
    };
  }>;
};

type ProductImageAnalysis = {
  productSummary: string;
  visualAttributes: string[];
  brandCues: string[];
  currentScene: string;
  campaignFitIdeas: string[];
  avoidElements: string[];
};

async function fileToDataUrl(file: File): Promise<string> {
  const bytes = Buffer.from(await file.arrayBuffer());
  const mimeType = file.type || "image/png";
  return `data:${mimeType};base64,${bytes.toString("base64")}`;
}

async function uploadGeneratedToCloudinary(dataUrl: string): Promise<string | null> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
  if (!cloudName || !uploadPreset) return null;

  const form = new FormData();
  form.set("file", dataUrl);
  form.set("upload_preset", uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: form
    }
  );

  if (!response.ok) {
    const detail = await response.text();
    console.error(
      `[api/product-image] Cloudinary upload for generated image failed. status=${response.status} body=${detail}`
    );
    return null;
  }

  const payload = (await response.json()) as { secure_url?: string };
  return payload.secure_url ?? null;
}

async function saveGeneratedImageToPublic(
  imageBytes: Buffer,
  extension = "png"
): Promise<string | null> {
  try {
    const folder = path.join(process.cwd(), "public", "generated-images");
    await mkdir(folder, { recursive: true });
    const filename = `product-${crypto.randomUUID()}.${extension}`;
    const filePath = path.join(folder, filename);
    await writeFile(filePath, imageBytes);
    return `/generated-images/${filename}`;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error(`[api/product-image] Failed saving local image file: ${message}`);
    return null;
  }
}

function getChatContentText(payload: OpenAIChatResponse): string {
  const rawContent = payload.choices?.[0]?.message?.content;
  if (typeof rawContent === "string") return rawContent.trim();
  if (Array.isArray(rawContent)) {
    return rawContent
      .map((part) => (part.type === "text" ? part.text ?? "" : ""))
      .join(" ")
      .trim();
  }
  return "";
}

function extractJsonObject(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const firstBrace = unfenced.indexOf("{");
  const lastBrace = unfenced.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return null;
  }
  return unfenced.slice(firstBrace, lastBrace + 1);
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const userPromptRaw = formData.get("prompt");
    const userPrompt =
      typeof userPromptRaw === "string" ? userPromptRaw.trim() : "";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "File is required." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, error: "Only image files are supported." },
        { status: 400 }
      );
    }

    if (!userPrompt) {
      return NextResponse.json(
        {
          success: false,
          error: "Prompt is required for AI image generation mode."
        },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: "OPENAI_API_KEY is required for product image generation."
        },
        { status: 501 }
      );
    }

    const model = process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-1.5";
    const promptModel = process.env.OPENAI_IMAGE_PROMPT_MODEL ?? "gpt-5-nano";
    const project = process.env.OPENAI_PROJECT;
    const organization = process.env.OPENAI_ORGANIZATION;
    const inputDataUrl = await fileToDataUrl(file);

    const promptHeaders: Record<string, string> = {
      "content-type": "application/json",
      Authorization: `Bearer ${apiKey}`
    };
    if (project) promptHeaders["OpenAI-Project"] = project;
    if (organization) promptHeaders["OpenAI-Organization"] = organization;

    const analysisResponse = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: promptHeaders,
        body: JSON.stringify({
          model: promptModel,
          max_completion_tokens: 500,
          messages: [
            {
              role: "system",
              content:
                [
                  "You are a product image analyst for ecommerce creative.",
                  "Analyze the uploaded product photo and return ONLY valid JSON.",
                  "Do not include markdown fences or extra commentary.",
                  "Use this exact schema:",
                  "{",
                  '  "productSummary": "string",',
                  '  "visualAttributes": ["string"],',
                  '  "brandCues": ["string"],',
                  '  "currentScene": "string",',
                  '  "campaignFitIdeas": ["string"],',
                  '  "avoidElements": ["string"]',
                  "}"
                ].join(" ")
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: [
                    "Email campaign prompt:",
                    userPrompt,
                    "",
                    "Task: analyze the uploaded product image and identify key visual/product attributes we must preserve.",
                    "Also propose campaign-fitting scene ideas based on the email prompt."
                  ].join("\n")
                },
                {
                  type: "image_url",
                  image_url: {
                    url: inputDataUrl
                  }
                }
              ]
            }
          ]
        })
      }
    );

    if (!analysisResponse.ok) {
      const detail = await analysisResponse.text();
      console.error(
        `[api/product-image] Image analysis failed. status=${analysisResponse.status} body=${detail}`
      );
      return NextResponse.json(
        {
          success: false,
          error: "Failed to analyze reference image.",
          detail: detail.slice(0, 300)
        },
        { status: analysisResponse.status }
      );
    }

    const analysisPayload = (await analysisResponse.json()) as OpenAIChatResponse;
    const analysisText = getChatContentText(analysisPayload);
    const analysisJson = extractJsonObject(analysisText);

    let analysis: ProductImageAnalysis | null = null;
    if (analysisJson) {
      try {
        analysis = JSON.parse(analysisJson) as ProductImageAnalysis;
      } catch {
        analysis = null;
      }
    }

    const analysisSummary = analysis
      ? JSON.stringify(analysis)
      : [
          "productSummary: Product from uploaded image",
          "visualAttributes: preserve shape, label cues, and overall identity",
          "brandCues: keep recognizable product styling",
          "currentScene: plain background product shot",
          "campaignFitIdeas: create a campaign-aligned marketing hero composition",
          "avoidElements: avoid flat catalog-like plain white background unless campaign requires it"
        ].join("\n");

    const promptBuildResponse = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: promptHeaders,
        body: JSON.stringify({
          model: promptModel,
          max_completion_tokens: 350,
          messages: [
            {
              role: "system",
              content:
                [
                  "You are a senior ecommerce art director writing prompts for gpt-image-1.5.",
                  "Output only one final prompt string, no bullets, no labels.",
                  "The prompt must preserve product identity from analysis while changing the scene to fit the campaign.",
                  "Do not leave the image as a plain packshot on white unless the campaign explicitly asks for minimal studio style.",
                  "Require realistic lighting, premium composition, and 3:2 landscape framing for 600x400 email usage."
                ].join(" ")
            },
            {
              role: "user",
              content: [
                "Email campaign prompt:",
                userPrompt,
                "",
                "Reference image analysis:",
                analysisSummary,
                "",
                "Write the final image-generation prompt now."
              ].join("\n")
            }
          ]
        })
      }
    );

    if (!promptBuildResponse.ok) {
      const detail = await promptBuildResponse.text();
      console.error(
        `[api/product-image] Prompt synthesis failed. status=${promptBuildResponse.status} body=${detail}`
      );
      return NextResponse.json(
        {
          success: false,
          error: "Failed to build improved image prompt.",
          detail: detail.slice(0, 300)
        },
        { status: promptBuildResponse.status }
      );
    }

    const promptBuildPayload =
      (await promptBuildResponse.json()) as OpenAIChatResponse;
    const finalPromptText = getChatContentText(promptBuildPayload);
    const improvedPrompt =
      finalPromptText ||
      [
        "Create a polished ecommerce product image for this email campaign.",
        `Campaign context: ${userPrompt}`,
        "Preserve product identity from the reference image.",
        "Create a campaign-specific lifestyle hero scene (not a plain white packshot).",
        "Use realistic premium lighting and composition.",
        "Output must be 3:2 landscape for 600x400 email placement."
      ].join(" ");

    console.info(
      `[api/product-image] Prompt built via analysis model=${promptModel}: ${improvedPrompt.slice(0, 220)}`
    );

    const openAiForm = new FormData();
    openAiForm.set("model", model);
    openAiForm.set("image", file);
    openAiForm.set("prompt", improvedPrompt);
    openAiForm.set("size", process.env.OPENAI_IMAGE_SIZE ?? "1536x1024");

    const headers: Record<string, string> = {
      Authorization: `Bearer ${apiKey}`
    };
    if (project) headers["OpenAI-Project"] = project;
    if (organization) headers["OpenAI-Organization"] = organization;

    const imageResponse = await fetch("https://api.openai.com/v1/images/edits", {
      method: "POST",
      headers,
      body: openAiForm
    });

    if (!imageResponse.ok) {
      const detail = await imageResponse.text();
      console.error(
        `[api/product-image] OpenAI image generation failed. status=${imageResponse.status} body=${detail}`
      );
      return NextResponse.json(
        {
          success: false,
          error: "Failed to generate product image.",
          detail: detail.slice(0, 300)
        },
        { status: imageResponse.status }
      );
    }

    const generated = (await imageResponse.json()) as OpenAIImageResponse;
    const first = generated.data?.[0];
    const directUrl = first?.url;
    const b64 = first?.b64_json;

    if (directUrl) {
      try {
        const sourceResponse = await fetch(directUrl);
        if (sourceResponse.ok) {
          const sourceBytes = Buffer.from(await sourceResponse.arrayBuffer());
          const localPath = await saveGeneratedImageToPublic(sourceBytes, "png");
          if (localPath) {
            return NextResponse.json({
              success: true,
              url: localPath,
              source: "local-file",
              improvedPrompt,
              recommendedRenderSize: "600x400"
            });
          }
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        console.warn(`[api/product-image] Could not localize direct URL image: ${message}`);
      }

      return NextResponse.json({
        success: true,
        url: directUrl,
        source: "openai-url",
        improvedPrompt,
        recommendedRenderSize: "600x400"
      });
    }

    if (!b64) {
      return NextResponse.json(
        {
          success: false,
          error: "OpenAI returned no image data."
        },
        { status: 502 }
      );
    }

    const bytes = Buffer.from(b64, "base64");
    const localPath = await saveGeneratedImageToPublic(bytes, "png");
    if (localPath) {
      return NextResponse.json({
        success: true,
        url: localPath,
        source: "local-file",
        improvedPrompt,
        recommendedRenderSize: "600x400"
      });
    }

    const dataUrl = `data:image/png;base64,${b64}`;
    const cloudinaryUrl = await uploadGeneratedToCloudinary(dataUrl);

    return NextResponse.json({
      success: true,
      url: cloudinaryUrl ?? dataUrl,
      source: cloudinaryUrl ? "cloudinary" : "inline",
      improvedPrompt,
      recommendedRenderSize: "600x400"
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return NextResponse.json(
      {
        success: false,
        error: "Something went wrong while generating the product image.",
        detail: message
      },
      { status: 500 }
    );
  }
}
