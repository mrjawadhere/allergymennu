# AllergyMenu

**Every foreign menu, decoded before the first bite.**  
AllergyMenu is a mobile-first web application that helps travelers with serious food allergies decode foreign-language restaurant menus using Google AI multimodal models (**Gemma** and **Gemini** via `@google/genai`) paired with a **deterministic TypeScript safety engine**.

> **Safety Notice:** Menu scan results and translations are an informational guide only. Always confirm ingredients, cooking oils, sauces, and cross-contact practices directly with restaurant staff before ordering.

---

## Key Features

- **AI Reads, Deterministic Code Decides:** Google AI extracts menu items, prices, explicitly listed ingredients, and likely unlisted components (pastes, oils, broths, garnishes). A pure, unit-tested rule engine in `src/utils/safetyEngine.ts` computes every **Safe / Ask / Avoid** verdict—never delegating safety classification to LLM guesses.
- **Full Urdu (`اردو`) & Thai Script Support:** Native RTL Nastaliq rendering for Urdu menus and waiter cards alongside Thai script, complete with built-in offline **Sample Thai Menu** and **Sample Urdu Menu** demos and a pre-loaded traveler demo profile (`Jawad Ahmed`).
- **Live Camera & Photo Upload Scanner (`/scan`):** Rear-camera viewfinder (`getUserMedia`) with torch/flip controls, drag-and-drop photo upload, and instant sample menu mode that works even without an API key.
- **Interactive Dish Inspector & AI Dish Advisor (`/results`):** Filter dishes by `Safe`, `Ask`, `Avoid`, inspect OCR confidence and hidden components, and ask follow-up preparation questions in an interactive drawer.
- **Table-Ready Waiter Card (`/waiter-card`):** High-contrast, server-ready allergy card in 20+ languages (including Urdu RTL, Thai, Japanese, Korean, Spanish, French, Arabic, Mandarin, Hindi, and more) with audio pronunciation and print/copy support.
- **Vercel-Ready Full-Stack Architecture:** Runs as an Express + Vite dev/prod server locally (`npm run dev`) and builds cleanly into static Vite assets (`dist/`) + Vercel Serverless Node API functions (`/api/index.ts`) via `vercel.json`.

---

## Using Gemma or Gemini with a Google AI Studio API Key

AllergyMenu calls Google AI exclusively from server-side endpoints (`/api/extract`, `/api/ask-dish`, `/api/waiter-card`) using the official `@google/genai` SDK—never exposing your API key to the browser.

1. Generate an API key in [Google AI Studio](https://aistudio.google.com/apikey).
2. Set `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) in your environment variables.
3. **(Optional) Select a Gemma Model:**  
   By default, the backend uses `gemini-4-hydrogen`. To run with an open **Gemma** model on your Google AI Studio API key (for example `gemma-3-27b-it` or `gemma-3-12b-it`), set:
   ```bash
   GOOGLE_AI_MODEL="gemma-3-27b-it"
   ```
   *(You can also set `GEMMA_MODEL="gemma-3-27b-it"`.)*

   When a `gemma-*` model is active, `server/apiApp.ts` automatically adapts the request format—folding system instructions and JSON schema instructions into the prompt and stripping optional markdown fences—so Gemma models work seamlessly with Zod validation.

### Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | For live AI | — | Google AI Studio API key (also accepts `GOOGLE_API_KEY`). App still supports full sample Thai & Urdu demos without a key. |
| `GOOGLE_AI_MODEL` | No | `gemini-4-hydrogen` | Set to `gemma-3-27b-it` (or another Google AI Studio Gemma/Gemini model ID). |
| `APP_URL` | No | — | Public URL of your deployment. |

---

## Deploy to Vercel

This repository is pre-configured for zero-friction Vercel deployment via `vercel.json` and `/api/index.ts`.

### Option 1: Deploy via Vercel Dashboard (GitHub / GitLab / Bitbucket)

1. Push this repository to your Git provider.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Vercel automatically reads `vercel.json`:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Serverless Function:** `api/index.ts` (`maxDuration: 30` seconds)
4. Add your **Environment Variables** in Vercel (**Project Settings → Environment Variables**):
   - `GEMINI_API_KEY` = your Google AI Studio API key
   - `GOOGLE_AI_MODEL` = `gemma-3-27b-it` *(optional, omit to use default `gemini-4-hydrogen`)*
5. Click **Deploy**.
6. Verify your live backend health check at `https://<your-project>.vercel.app/api/health` (returns `{ "ok": true, "configured": true, "model": "..." }`).

### Option 2: Deploy via Vercel CLI

```bash
npm install -g vercel
vercel
```

Set your production secrets via CLI:

```bash
vercel env add GEMINI_API_KEY production
vercel env add GOOGLE_AI_MODEL production   # e.g. gemma-3-27b-it
vercel --prod
```

> **Note on Vercel Serverless Payload Limits:** Vercel serverless functions enforce a 4.5 MB request body limit. Modern phone photos under ~3 MB upload directly; if scanning ultra-high-resolution RAW/48MP photos on Vercel, crop or resize slightly before upload.

---

## Local Development

### Prerequisites
- **Node.js** `>= 20`
- **npm** `>= 10`

### Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Create local env file
cp .env.example .env
# Edit .env and add your Google AI Studio GEMINI_API_KEY (and optionally GOOGLE_AI_MODEL="gemma-3-27b-it")

# 3. Start full-stack dev server (Express API + Vite on port 3000)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts `server.ts` with Express `/api/*` + Vite dev middleware on port `3000`. |
| `npm run build` | Builds the production Vite frontend into `dist/`. |
| `npm start` | Serves the production `dist/` bundle and `/api/*` routes via Node (`server.ts`). |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`). |
| `npm test` | Runs deterministic safety engine & server model helper unit tests (`tsx --test`). |

---

## Project Architecture

```text
├── api/
│   └── index.ts              # Vercel serverless handler wrapping createApiApp()
├── server/
│   ├── apiApp.ts             # Express API routes (/api/health, /extract, /ask-dish, /waiter-card)
│   ├── modelHelpers.ts       # Google AI key/model resolution, Gemma prompt adapter & JSON extractor
│   └── modelHelpers.test.ts  # Unit tests for model helpers
├── server.ts                 # Local dev & standalone Node server entrypoint
├── vercel.json               # Vercel Vite build, serverless maxDuration, and SPA/API rewrites
├── src/
│   ├── components/           # Layout, DishDetailDrawer, SafetyUI, SafetyTestsModal
│   ├── context/              # AllergyContext (localStorage passport + active scan state)
│   ├── data/                 # Allergen synonym dictionary, Sample Thai & Urdu menus
│   ├── pages/                # HomePage, ProfilePage, ScanPage, ResultsPage, WaiterCardPage
│   ├── types/                # Shared TypeScript interfaces
│   └── utils/                # Deterministic safetyEngine.ts & safetyEngine.test.ts
└── .env.example              # Environment variable template
```

---

## Privacy & Safety Guarantees

- **In-Memory Image Processing:** Uploaded menu images are processed transiently in server memory and sent directly to Google AI for extraction—no menu images or user histories are persisted in a database.
- **Zero Client API Key Exposure:** `@google/genai` is imported and executed strictly on the server (`/server/apiApp.ts`), never in frontend bundles.
- **Strict Non-Guarantee Guardrails:** `sanitizeSafetyCopy()` enforces that neither AI responses nor UI text ever claim a dish is *"100% safe"*, *"completely safe"*, or *"guaranteed"*.
