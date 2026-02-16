"use client";

import Image from "next/image";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type { BrandColors } from "@/lib/palettes";

/* ── Types ─────────────────────────────────────────────── */

type UploadedImage = {
  url: string;
  type: "logo" | "product";
  name: string;
  source: "cloud" | "local" | "generated";
};

type ProductImageMode = "upload" | "generate";

type Scenario = {
  id: string;
  label: string;
  icon: string;
  prompt: string;
};

type RecommendedPalette = {
  name: string;
  rationale: string;
  colors: BrandColors;
};

type DetailSection = {
  label: string;
  content: string;
};

type GeneratedEmailContent = {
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

type ContentPlan = {
  campaignAngle: string;
  targetReader: string;
  corePromise: string;
  proofPoints: string[];
  toneWords: string[];
  ctaStrategy: string;
  avoidPhrases: string[];
};

/* ── Constants ─────────────────────────────────────────── */

const starterPrompt = "20% off weekend sale for handmade candles";
const maxUploadSizeBytes = 5 * 1024 * 1024;

const scenarios: Scenario[] = [
  {
    id: "flash-sale",
    label: "Flash Sale",
    icon: "⚡",
    prompt:
      "24-hour flash sale with 30% off all products and free shipping over $50."
  },
  {
    id: "new-product",
    label: "New Product",
    icon: "✦",
    prompt:
      "Launch announcement for our new organic skincare collection with introductory pricing."
  },
  {
    id: "event",
    label: "Event Invite",
    icon: "📍",
    prompt:
      "Invite customers to our in-store spring styling event this Saturday from 1 PM to 5 PM."
  },
  {
    id: "newsletter",
    label: "Newsletter",
    icon: "📬",
    prompt:
      "Monthly update featuring our top blog posts, one customer story, and a limited-time offer."
  }
];

/* ── Component ─────────────────────────────────────────── */

export default function HomePage() {
  const [prompt, setPrompt] = useState(starterPrompt);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [productImageMode, setProductImageMode] =
    useState<ProductImageMode>("upload");
  const [productReferenceFile, setProductReferenceFile] = useState<File | null>(
    null
  );
  const [html, setHtml] = useState("");
  const [recommendedPalettes, setRecommendedPalettes] = useState<
    RecommendedPalette[]
  >([]);
  const [selectedPalette, setSelectedPalette] =
    useState<RecommendedPalette | null>(null);
  const [generatedContent, setGeneratedContent] =
    useState<GeneratedEmailContent | null>(null);
  const [contentPlan, setContentPlan] = useState<ContentPlan | null>(null);
  const [refinement, setRefinement] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [outputView, setOutputView] = useState<"preview" | "code">("preview");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [isPreviewEditMode, setIsPreviewEditMode] = useState(false);

  const desktopPreviewRef = useRef<HTMLIFrameElement | null>(null);
  const mobilePreviewRef = useRef<HTMLIFrameElement | null>(null);

  const progress = useMemo(() => {
    return {
      briefReady: prompt.trim().length > 0,
      hasOutput: html.length > 0,
      canRefine: html.length > 0
    };
  }, [html, prompt]);

  function setIframeEditable(
    iframe: HTMLIFrameElement | null,
    editable: boolean
  ) {
    const doc = iframe?.contentDocument;
    if (!doc) return;
    doc.designMode = editable ? "on" : "off";
    if (doc.body) {
      doc.body.style.cursor = editable ? "text" : "auto";
    }
  }

  function getEditedHtmlFromIframe(): string | null {
    const iframe =
      desktopPreviewRef.current?.contentDocument?.documentElement
        ? desktopPreviewRef.current
        : mobilePreviewRef.current;
    const doc = iframe?.contentDocument;
    if (!doc?.documentElement) return null;
    return `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`;
  }

  function onApplyPreviewEdits() {
    const editedHtml = getEditedHtmlFromIframe();
    if (!editedHtml) {
      setError("No preview content found to apply.");
      return;
    }
    setHtml(editedHtml);
    setStatus("Direct edits applied to HTML.");
  }

  useEffect(() => {
    if (outputView !== "preview") {
      setIsPreviewEditMode(false);
    }
  }, [outputView]);

  useEffect(() => {
    setIframeEditable(desktopPreviewRef.current, isPreviewEditMode);
    setIframeEditable(mobilePreviewRef.current, isPreviewEditMode);
  }, [isPreviewEditMode, html, previewMode, outputView]);

  function replaceColorInHtml(sourceHtml: string, fromHex: string, toHex: string) {
    const escaped = fromHex.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return sourceHtml.replace(new RegExp(escaped, "gi"), toHex);
  }

  function onApplyPaletteTheme(palette: RecommendedPalette) {
    if (!html) {
      setError("Generate an email before changing theme.");
      return;
    }

    const referenceColors =
      selectedPalette?.colors ?? recommendedPalettes[0]?.colors ?? null;
    if (!referenceColors) {
      setError("No theme data available.");
      return;
    }

    const keys: Array<keyof BrandColors> = [
      "primary",
      "secondary",
      "background",
      "text"
    ];

    let updatedHtml = html;
    for (const key of keys) {
      updatedHtml = replaceColorInHtml(
        updatedHtml,
        referenceColors[key],
        palette.colors[key]
      );
    }

    if (updatedHtml === html) {
      setError(
        "This theme could not be auto-applied to the current HTML. Regenerate to use a different palette."
      );
      return;
    }

    setHtml(updatedHtml);
    setSelectedPalette(palette);
    setStatus(`Applied theme: ${palette.name}`);
    setError("");
  }

  /* ── Handlers (unchanged logic) ──────────────────────── */

  async function uploadFile(file: File, type: "logo" | "product") {
    const formData = new FormData();
    formData.set("file", file);

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData
    });

    if (!response.ok) {
      let errorText = "";
      try {
        const errorData = (await response.json()) as {
          error?: string;
          hint?: string;
        };
        errorText = [errorData.error, errorData.hint].filter(Boolean).join(" ");
      } catch {
        errorText = "Upload service unavailable.";
      }
      console.warn(`[upload] Falling back to local image URL. ${errorText}`);
      return {
        url: URL.createObjectURL(file),
        type,
        name: file.name,
        source: "local"
      } satisfies UploadedImage;
    }

    const data = (await response.json()) as { url?: string };
    return {
      url: data.url ?? URL.createObjectURL(file),
      type,
      name: file.name,
      source: data.url ? "cloud" : "local"
    } satisfies UploadedImage;
  }

  async function onImageChange(
    event: ChangeEvent<HTMLInputElement>,
    type: "logo" | "product"
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    event.target.value = "";

    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file.");
      return;
    }

    if (file.size > maxUploadSizeBytes) {
      setError("Image is too large. Please upload files smaller than 5MB.");
      return;
    }

    setStatus("Uploading image…");
    setError("");

    try {
      if (type === "product" && productImageMode === "generate") {
        setProductReferenceFile(file);
        setImages((prev) => [
          ...prev.filter((image) => image.type !== type),
          {
            url: URL.createObjectURL(file),
            type,
            name: file.name,
            source: "local"
          }
        ]);
        setStatus(
          "Reference image ready. AI prompt + final product image will be generated when you click Generate Email."
        );
        return;
      }

      const uploaded = await uploadFile(file, type);
      setImages((prev) => [
        ...prev.filter((image) => image.type !== type),
        uploaded
      ]);
      if (type === "product") {
        setProductReferenceFile(null);
      }
      const label = type === "logo" ? "Logo" : "Product image";
      setStatus(
        uploaded.source === "cloud"
          ? `${label} uploaded.`
          : `${label} added locally (cloud upload unavailable).`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Image upload failed. Please try again."
      );
      setStatus("");
    }
  }

  async function generateProductImage(file: File, emailPrompt: string) {
    const trimmedPrompt = emailPrompt.trim();
    if (!trimmedPrompt) {
      throw new Error("Please enter the email prompt before generating an image.");
    }

    const formData = new FormData();
    formData.set("file", file);
    formData.set("prompt", trimmedPrompt);

    const response = await fetch("/api/product-image", {
      method: "POST",
      body: formData
    });

    if (!response.ok) {
      let errorText = "AI image generation failed.";
      try {
        const errorData = (await response.json()) as {
          error?: string;
          detail?: string;
        };
        errorText = [errorData.error, errorData.detail].filter(Boolean).join(" ");
      } catch {
        // Keep default message.
      }
      throw new Error(errorText);
    }

    const data = (await response.json()) as { url?: string };
    if (!data.url) {
      throw new Error("No generated image URL was returned.");
    }

    return {
      url: data.url,
      type: "product",
      name: `${file.name.replace(/\.[^/.]+$/, "")}-generated.png`,
      source: "generated"
    } satisfies UploadedImage;
  }

  async function onGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isGenerating) return;

    setError("");
    setIsGenerating(true);

    try {
      let imagesForGeneration = images;

      if (productImageMode === "generate") {
        if (!productReferenceFile) {
          throw new Error(
            "Upload a product reference image before generating the email."
          );
        }

        setStatus("Improving image prompt and generating product image…");
        const generatedProductImage = await generateProductImage(
          productReferenceFile,
          prompt
        );
        imagesForGeneration = [
          ...images.filter((image) => image.type !== "product"),
          generatedProductImage
        ];
        setImages(imagesForGeneration);
      }

      const hasLocalOnlyImages = imagesForGeneration.some(
        (image) => image.source === "local"
      );
      setStatus(
        hasLocalOnlyImages
          ? "Generating email (some images are local only)."
          : "Generating your email…"
      );

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          prompt,
          images: imagesForGeneration,
          template: "promotional"
        })
      });

      const data = (await response.json()) as {
        success: boolean;
        html?: string;
        recommendedPalettes?: RecommendedPalette[];
        selectedPalette?: BrandColors;
        selectedPaletteName?: string;
        selectedPaletteRationale?: string;
        contentPlan?: ContentPlan;
        generatedContent?: GeneratedEmailContent;
        meta?: {
          provider?: string;
          model?: string | null;
          usedFallback?: boolean;
        };
        conversationId?: string;
        error?: string;
        detail?: string;
      };

      if (!response.ok || !data.success || !data.html) {
        throw new Error(data.detail ?? data.error ?? "Generation failed.");
      }

      setHtml(data.html);
      setOutputView("preview");
      setRecommendedPalettes(
        Array.isArray(data.recommendedPalettes)
          ? data.recommendedPalettes
          : []
      );
      setGeneratedContent(data.generatedContent ?? null);
      setContentPlan(data.contentPlan ?? null);

      if (
        data.selectedPalette &&
        data.selectedPaletteName &&
        data.selectedPaletteRationale
      ) {
        setSelectedPalette({
          name: data.selectedPaletteName,
          rationale: data.selectedPaletteRationale,
          colors: data.selectedPalette
        });
      } else {
        setSelectedPalette(null);
      }

      setConversationId(data.conversationId ?? null);
      setStatus(
        data.meta?.usedFallback
          ? "Email generated with fallback mode."
          : "Email generated."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate email."
      );
      setStatus("");
    } finally {
      setIsGenerating(false);
    }
  }

  async function onRefine() {
    if (!html || !refinement.trim() || isRefining) return;

    setStatus("Updating email…");
    setError("");
    setIsRefining(true);

    try {
      const response = await fetch("/api/refine", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          conversationId,
          currentHtml: html,
          refinement
        })
      });

      const data = (await response.json()) as {
        success: boolean;
        html?: string;
        conversationId?: string;
        error?: string;
      };

      if (!response.ok || !data.success || !data.html) {
        throw new Error(data.error ?? "Refinement failed.");
      }

      setHtml(data.html);
      setConversationId(data.conversationId ?? null);
      setRefinement("");
      setStatus("Email updated.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to refine email."
      );
      setStatus("");
    } finally {
      setIsRefining(false);
    }
  }

  async function onCopy() {
    if (!html) return;
    try {
      await navigator.clipboard.writeText(html);
      setStatus("HTML copied.");
    } catch {
      setError("Copy failed. Please copy from the code box.");
    }
  }

  function onDownloadHtml() {
    if (!html) return;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "generated-email.html";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setStatus("HTML downloaded.");
  }

  /* ── Render ──────────────────────────────────────────── */

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      {/* ─── Top bar ───────────────────────────────────── */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-raised)] px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)]">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
          </div>
          <span className="font-display text-sm font-bold tracking-tight text-[var(--ink)]">
            Mailcraft
          </span>
          <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 font-display text-[10px] font-bold uppercase tracking-widest text-[var(--accent)]">
            AI
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Progress dots */}
          <div className="mr-2 flex items-center gap-1.5">
            <div
              className={`h-2 w-2 rounded-full transition-colors ${
                progress.briefReady
                  ? "bg-[var(--success)]"
                  : "bg-[var(--border)]"
              }`}
              title="Brief ready"
            />
            <div
              className={`h-2 w-2 rounded-full transition-colors ${
                progress.hasOutput
                  ? "bg-[var(--success)]"
                  : "bg-[var(--border)]"
              }`}
              title="Draft generated"
            />
            <div
              className={`h-2 w-2 rounded-full transition-colors ${
                progress.canRefine
                  ? "bg-[var(--success)]"
                  : "bg-[var(--border)]"
              }`}
              title="Ready to refine"
            />
          </div>

          <button
            type="button"
            onClick={onCopy}
            className="btn-ghost px-3 py-1.5 text-xs"
            disabled={!html}
          >
            Copy HTML
          </button>
          <button
            type="button"
            onClick={onDownloadHtml}
            className="btn-ghost px-3 py-1.5 text-xs"
            disabled={!html}
          >
            Export
          </button>
        </div>
      </header>

      {/* ─── Status / Error toasts ─────────────────────── */}
      {(status || error) && (
        <div className="absolute left-1/2 top-16 z-50 -translate-x-1/2 animate-slide-up">
          {error ? (
            <div className="toast-error px-4 py-2 text-sm shadow-lg">
              {error}
            </div>
          ) : (
            <div className="toast-success px-4 py-2 text-sm shadow-lg">
              {status}
            </div>
          )}
        </div>
      )}

      {/* ─── Main workspace (two-panel) ────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ─── LEFT: Controls ──────────────────────────── */}
        <aside className="flex w-full flex-col overflow-y-auto border-r border-[var(--border)] bg-[var(--bg)] lg:w-[440px] lg:min-w-[400px]">
          <div className="flex flex-1 flex-col gap-5 p-5">
            {/* Campaign brief */}
            <section className="animate-slide-up">
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--accent-soft)] font-display text-xs font-bold text-[var(--accent)]">
                  1
                </span>
                <h2 className="text-sm font-semibold text-[var(--ink)]">
                  Campaign Brief
                </h2>
              </div>

              <form className="space-y-3" onSubmit={onGenerate}>
                <textarea
                  className="input-dark h-32 w-full resize-none px-4 py-3 text-sm leading-relaxed"
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder={starterPrompt}
                  required
                />

                {/* Quick starters */}
                <div className="flex flex-wrap gap-2">
                  {scenarios.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setPrompt(s.prompt)}
                      className="chip"
                    >
                      <span>{s.icon}</span>
                      {s.label}
                    </button>
                  ))}
                </div>

                {/* Image uploads */}
                <div className="grid grid-cols-2 gap-2">
                  <label className="upload-zone flex cursor-pointer flex-col items-center gap-1 px-3 py-3 text-center text-xs transition">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-50">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <polyline points="21,15 16,10 5,21" />
                    </svg>
                    <span>Logo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => onImageChange(event, "logo")}
                      className="hidden"
                    />
                  </label>
                  <div className="space-y-2">
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-panel)] px-3 py-2">
                      <p className="mb-1 text-[11px] font-semibold text-[var(--ink-muted)]">
                        Product image mode
                      </p>
                      <div className="flex flex-col gap-1 text-[11px] text-[var(--ink)]">
                        <label className="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={productImageMode === "upload"}
                            onChange={() => setProductImageMode("upload")}
                          />
                          Upload your own
                        </label>
                        <label className="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={productImageMode === "generate"}
                            onChange={() => setProductImageMode("generate")}
                          />
                          Generate
                        </label>
                      </div>
                    </div>
                    <label className="upload-zone flex cursor-pointer flex-col items-center gap-1 px-3 py-3 text-center text-xs transition">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-50">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21,15 16,10 5,21" />
                      </svg>
                      <span>
                        {productImageMode === "generate"
                          ? "Reference image (AI will enhance)"
                          : "Product image"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(event) => onImageChange(event, "product")}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Attached images preview */}
                {images.length > 0 && (
                  <div className="flex gap-2">
                    {images.map((image) => (
                      <div
                        key={`${image.type}-${image.url}`}
                        className="group relative flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-panel)] p-2"
                      >
                        <Image
                          src={image.url}
                          alt={image.name}
                          width={36}
                          height={36}
                          unoptimized
                          className="h-9 w-9 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs text-[var(--ink)]">
                            {image.name}
                          </p>
                          <p className="text-[10px] text-[var(--ink-faint)]">
                            {image.type} · {image.source}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Generate button */}
                <button
                  className={`btn-primary w-full px-4 py-3 text-sm ${
                    isGenerating ? "generating-shimmer" : ""
                  }`}
                  type="submit"
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg
                        className="h-4 w-4 animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeDasharray="60"
                          strokeDashoffset="20"
                          strokeLinecap="round"
                        />
                      </svg>
                      Generating…
                    </span>
                  ) : (
                    "Generate Email"
                  )}
                </button>
              </form>
            </section>

            {/* Refinement */}
            <section
              className="animate-slide-up"
              style={{ animationDelay: "120ms" }}
            >
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[var(--accent-soft)] font-display text-xs font-bold text-[var(--accent)]">
                  2
                </span>
                <h2 className="text-sm font-semibold text-[var(--ink)]">
                  Refine
                </h2>
                {!progress.canRefine && (
                  <span className="text-[10px] text-[var(--ink-faint)]">
                    generate first
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  value={refinement}
                  onChange={(event) => setRefinement(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      onRefine();
                    }
                  }}
                  placeholder="e.g. bigger CTA, friendlier tone…"
                  className="input-dark flex-1 px-3 py-2.5 text-sm"
                  disabled={!progress.canRefine}
                />
                <button
                  type="button"
                  onClick={onRefine}
                  className="btn-primary shrink-0 px-4 py-2.5 text-sm"
                  disabled={!html || !refinement.trim() || isRefining}
                >
                  {isRefining ? "…" : "Apply"}
                </button>
              </div>
            </section>

            {/* AI details (collapsible) */}
            {(selectedPalette ||
              recommendedPalettes.length > 0 ||
              contentPlan ||
              generatedContent) && (
              <section
                className="animate-slide-up"
                style={{ animationDelay: "200ms" }}
              >
                <button
                  type="button"
                  onClick={() => setShowDetails(!showDetails)}
                  className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--ink-muted)] transition hover:text-[var(--ink)]"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className={`transition-transform ${showDetails ? "rotate-90" : ""}`}
                  >
                    <polyline points="9,18 15,12 9,6" />
                  </svg>
                  AI Details
                </button>

                {showDetails && (
                  <div className="animate-fade-in space-y-3">
                    {selectedPalette && (
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-panel)] p-3">
                        <p className="text-xs font-semibold text-[var(--ink)]">
                          {selectedPalette.name}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-[var(--ink-muted)]">
                          {selectedPalette.rationale}
                        </p>
                      </div>
                    )}

                    {recommendedPalettes.length > 0 && (
                      <div className="grid grid-cols-2 gap-2">
                        {recommendedPalettes.map((palette) => (
                          <div
                            key={`${palette.name}-${palette.colors.primary}`}
                            className={`rounded-xl border bg-[var(--bg-panel)] p-3 ${
                              selectedPalette?.name === palette.name
                                ? "border-[var(--accent)]"
                                : "border-[var(--border)]"
                            }`}
                          >
                            <p className="text-xs font-semibold text-[var(--ink)]">
                              {palette.name}
                            </p>
                            <div className="mt-1.5 flex gap-1">
                              {Object.values(palette.colors).map((color) => (
                                <span
                                  key={`${palette.name}-${color}`}
                                  className="h-3.5 w-3.5 rounded-full border border-white/10"
                                  style={{ background: color }}
                                />
                              ))}
                            </div>
                            <p className="mt-1.5 text-[10px] leading-relaxed text-[var(--ink-faint)]">
                              {palette.rationale}
                            </p>
                            <button
                              type="button"
                              onClick={() => onApplyPaletteTheme(palette)}
                              className={`mt-2 w-full rounded-md border px-2 py-1 text-[10px] font-semibold transition ${
                                selectedPalette?.name === palette.name
                                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                                  : "border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                              }`}
                              disabled={!html}
                            >
                              {selectedPalette?.name === palette.name
                                ? "Current Theme"
                                : "Apply Theme"}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {contentPlan && (
                      <div className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-panel)] p-3 text-[11px] text-[var(--ink-muted)]">
                        <p>
                          <span className="font-semibold text-[var(--ink)]">
                            Angle:
                          </span>{" "}
                          {contentPlan.campaignAngle}
                        </p>
                        <p>
                          <span className="font-semibold text-[var(--ink)]">
                            Audience:
                          </span>{" "}
                          {contentPlan.targetReader}
                        </p>
                        <p>
                          <span className="font-semibold text-[var(--ink)]">
                            Promise:
                          </span>{" "}
                          {contentPlan.corePromise}
                        </p>
                        <p>
                          <span className="font-semibold text-[var(--ink)]">
                            Tone:
                          </span>{" "}
                          {contentPlan.toneWords.join(", ")}
                        </p>
                      </div>
                    )}

                    {generatedContent && (
                      <div className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-panel)] p-3 text-[11px] text-[var(--ink-muted)]">
                        <p>
                          <span className="font-semibold text-[var(--ink)]">
                            Subject:
                          </span>{" "}
                          {generatedContent.subjectLine}
                        </p>
                        <p>
                          <span className="font-semibold text-[var(--ink)]">
                            Preheader:
                          </span>{" "}
                          {generatedContent.preheader}
                        </p>
                        <p>
                          <span className="font-semibold text-[var(--ink)]">
                            Headline:
                          </span>{" "}
                          {generatedContent.headline}
                        </p>
                        {generatedContent.heroSubtitle && (
                          <p>
                            <span className="font-semibold text-[var(--ink)]">
                              Subtitle:
                            </span>{" "}
                            {generatedContent.heroSubtitle}
                          </p>
                        )}
                        <p>
                          <span className="font-semibold text-[var(--ink)]">
                            Body:
                          </span>{" "}
                          {generatedContent.body}
                        </p>
                        {generatedContent.detailSections?.length > 0 && (
                          <div className="mt-1 space-y-1 border-t border-[var(--border)] pt-1.5">
                            {generatedContent.detailSections.map((section) => (
                              <p key={section.label}>
                                <span className="font-semibold text-[var(--ink)]">
                                  {section.label}:
                                </span>{" "}
                                {section.content}
                              </p>
                            ))}
                          </div>
                        )}
                        <p>
                          <span className="font-semibold text-[var(--ink)]">
                            CTA:
                          </span>{" "}
                          {generatedContent.ctaLabel} (
                          {generatedContent.ctaUrl})
                        </p>
                        {generatedContent.closingLine && (
                          <p>
                            <span className="font-semibold text-[var(--ink)]">
                              Closing:
                            </span>{" "}
                            {generatedContent.closingLine}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}
          </div>
        </aside>

        {/* ─── RIGHT: Preview ──────────────────────────── */}
        <main className="hidden flex-1 flex-col overflow-hidden bg-[var(--bg)] lg:flex">
          {/* Preview toolbar */}
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-raised)] px-4">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setOutputView("preview")}
                className={`btn-ghost px-3 py-1 text-xs ${
                  outputView === "preview" ? "active" : ""
                }`}
              >
                Preview
              </button>
              <button
                type="button"
                onClick={() => setOutputView("code")}
                className={`btn-ghost px-3 py-1 text-xs ${
                  outputView === "code" ? "active" : ""
                }`}
              >
                HTML
              </button>
            </div>

            {outputView === "preview" && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewMode("desktop")}
                    className={`rounded-md px-2 py-1 transition ${
                      previewMode === "desktop"
                        ? "bg-[var(--bg-panel)] text-[var(--ink)]"
                        : "text-[var(--ink-faint)] hover:text-[var(--ink-muted)]"
                    }`}
                    title="Desktop"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                      <line x1="8" y1="21" x2="16" y2="21" />
                      <line x1="12" y1="17" x2="12" y2="21" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("mobile")}
                    className={`rounded-md px-2 py-1 transition ${
                      previewMode === "mobile"
                        ? "bg-[var(--bg-panel)] text-[var(--ink)]"
                        : "text-[var(--ink-faint)] hover:text-[var(--ink-muted)]"
                    }`}
                    title="Mobile"
                  >
                    <svg width="14" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                      <line x1="12" y1="18" x2="12.01" y2="18" />
                    </svg>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPreviewEditMode((prev) => !prev)}
                  className={`btn-ghost px-2.5 py-1 text-xs ${isPreviewEditMode ? "active" : ""}`}
                  disabled={!html}
                  title="Edit text directly in preview"
                >
                  {isPreviewEditMode ? "Editing On" : "Enable Edit"}
                </button>
                <button
                  type="button"
                  onClick={onApplyPreviewEdits}
                  className="btn-ghost px-2.5 py-1 text-xs"
                  disabled={!html}
                  title="Apply direct preview edits to HTML"
                >
                  Apply Edits
                </button>
              </div>
            )}
          </div>

          {/* Preview content */}
          <div className="flex flex-1 items-start justify-center overflow-auto p-6">
            {outputView === "preview" ? (
              html ? (
                <div
                  className="device-frame panel-glow transition-all duration-300"
                  style={{
                    width: previewMode === "mobile" ? 390 : "100%",
                    maxWidth: previewMode === "mobile" ? 390 : 720,
                    height: "100%",
                    minHeight: 500
                  }}
                >
                  <iframe
                    ref={desktopPreviewRef}
                    className="h-full w-full"
                    title="Email preview"
                    srcDoc={html}
                    onLoad={() =>
                      setIframeEditable(desktopPreviewRef.current, isPreviewEditMode)
                    }
                    style={{ minHeight: 460 }}
                  />
                </div>
              ) : (
                /* Empty state */
                <div className="flex h-full w-full max-w-md flex-col items-center justify-center gap-4 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg-raised)]">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--ink-faint)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--ink-muted)]">
                      No email generated yet
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-faint)]">
                      Describe your campaign on the left and hit Generate
                    </p>
                  </div>
                  <div className="mt-4 w-full max-w-xs space-y-2">
                    <div className="skeleton-line w-full" />
                    <div className="skeleton-line w-4/5" />
                    <div className="skeleton-line w-3/5" />
                  </div>
                </div>
              )
            ) : (
              /* Code view */
              <pre className="code-block h-full w-full overflow-auto p-5">
                {html || "<!-- HTML appears here after generation -->"}
              </pre>
            )}
          </div>
        </main>

        {/* ─── Mobile preview (shown below controls on small screens) ── */}
        <div className="flex flex-1 flex-col overflow-hidden lg:hidden">
          {html ? (
            <div className="flex flex-1 flex-col">
              <div className="flex h-10 items-center gap-2 border-b border-[var(--border)] bg-[var(--bg-raised)] px-3">
                <button
                  type="button"
                  onClick={() => setOutputView("preview")}
                  className={`btn-ghost px-2 py-0.5 text-[11px] ${
                    outputView === "preview" ? "active" : ""
                  }`}
                >
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => setOutputView("code")}
                  className={`btn-ghost px-2 py-0.5 text-[11px] ${
                    outputView === "code" ? "active" : ""
                  }`}
                >
                  HTML
                </button>
              </div>
              {outputView === "preview" ? (
                <div className="flex-1 overflow-auto bg-white">
                  <iframe
                    ref={mobilePreviewRef}
                    className="h-full w-full"
                    title="Email preview"
                    srcDoc={html}
                    onLoad={() =>
                      setIframeEditable(mobilePreviewRef.current, isPreviewEditMode)
                    }
                    style={{ minHeight: 400 }}
                  />
                </div>
              ) : (
                <pre className="code-block flex-1 overflow-auto p-4">
                  {html}
                </pre>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
