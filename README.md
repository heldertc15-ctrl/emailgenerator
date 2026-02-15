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
- `OPENAI_PROJECT` (optional; set if your key is project-scoped and requires project header)
- `OPENAI_ORGANIZATION` (optional)
- `CLOUDINARY_CLOUD_NAME` (optional for uploads)
- `CLOUDINARY_UPLOAD_PRESET` (optional for uploads)

Without Cloudinary env vars, image upload falls back to local browser preview URLs.
