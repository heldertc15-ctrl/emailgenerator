# AI Email HTML Generator

Initial MVP scaffold based on `documentation.md`.

## Implemented

- Next.js 14 + TypeScript + Tailwind setup
- Main app flow:
  - prompt input
  - image uploads
  - palette/custom color selection
  - HTML generation
  - live preview + code panel + copy
  - refinement prompt input
- API routes:
  - `POST /api/generate`
  - `POST /api/refine`
  - `POST /api/upload`
  - `POST /api/product-image`
- Fallback HTML generator when OpenAI key is not configured
- Cloudinary upload integration when env vars are configured

## Run locally

1. Install dependencies:
   - `npm install`
2. Configure environment:
   - `Copy .env.example to .env.local and fill values as needed`
3. Start dev server:
   - `npm run dev`

## Environment variables

- `OPENAI_API_KEY` (optional for AI generation; fallback used when missing)
- `OPENAI_MODEL` (optional, defaults to `gpt-5.1`)
- `OPENAI_FALLBACK_MODEL` (optional; if set, retries once with this model on failure)
- `OPENAI_IMAGE_MODEL` (optional, defaults to `gpt-image-1.5`; used for final product image generation)
- `OPENAI_IMAGE_PROMPT_MODEL` (optional, defaults to `gpt-5-nano`; low-cost model used to improve the image prompt from email prompt + reference image)
- `OPENAI_IMAGE_SIZE` (optional, defaults to `1536x1024` for a 3:2 layout that maps cleanly to 600x400 rendering)
- `OPENAI_PROJECT` (optional; set if your key is project-scoped and requires project header)
- `OPENAI_ORGANIZATION` (optional)
- `CLOUDINARY_CLOUD_NAME` (optional for uploads)
- `CLOUDINARY_UPLOAD_PRESET` (optional for uploads)

Without Cloudinary env vars, image upload falls back to local browser preview URLs.

## Product image modes

- `Upload your own`: uses the uploaded product image directly in generated email content.
- `Generate`: runs a 2-step flow:
  1. Low-cost model builds an improved image prompt from your email prompt + uploaded reference image.
  2. `gpt-image-1.5` generates the final product image using that improved prompt.

Both modes use the same `OPENAI_API_KEY`; no separate key is required unless you switch to a different image provider.
