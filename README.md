# AllergyMenu

**Every foreign menu, decoded before the first bite.**  
Built for a hackathon sponsored by **Google Gemini API**, **AllergyMenu** is a mobile-first web application that helps travelers with serious food allergies decode foreign-language restaurant menus in seconds using the official **Google Gemini API (`@google/genai`)** paired with a **deterministic TypeScript safety engine**.

> **Hackathon & Sponsor Note:** This project is built using the **Google Gemini API** (via `@google/genai`) for a hackathon sponsored by **Google Gemini API**. All AI calls execute securely on the server (`server/apiApp.ts`) using `GEMINI_API_KEY`.

> **Food Safety Notice:** Menu scan results, hidden-component flags, and translations are an informational aid only. Always verify ingredients, cooking oils, sauces, and cross-contact practices directly with restaurant staff before ordering.

---

## How the Google Gemini API Powers AllergyMenu

AllergyMenu integrates the official **`@google/genai`** TypeScript SDK (`^3.8.0`) exclusively on the backend (`/server/apiApp.ts`), keeping API credentials out of browser bundles and protecting every user interaction with Zod schema validation and safety copy guardrails.

| Endpoint | Gemini API Capabilities Used | Purpose |
| --- | --- | --- |
| `POST /api/extract` | Multimodal `generateContent` (`gemini-4-hydrogen`), `ThinkingLevel.LOW`, `responseMimeType: "application/json"`, strict `responseSchema`, `seed: 42`, and prompt-injection defense | Transcribes native-script dishes (Thai, Urdu RTL, Japanese, etc.), translates names, separates explicit vs. likely unlisted culinary components (pastes, oils, broths, garnishes), scores OCR readability, and generates a native kitchen confirmation question. Includes automatic retry + Zod verification (`MenuExtractionOutputSchema`). |
| `POST /api/ask-dish` | Structured JSON `generateContent` grounded in dish OCR data, diner allergy profile, and conversation history | Answers follow-up preparation and substitution questions inside the Dish Inspector drawer without ever overriding the deterministic verdict (`Safe` / `Ask` / `Avoid`). |
| `POST /api/waiter-card` | Structured JSON translation via `generateContent` | Translates the diner's personalized allergy passport, EpiPen note, and cross-contact warning into 20+ languages with culturally polite restaurant phrasing. |
| `GET /api/health` | Runtime configuration inspection | Reports `{ ok, configured, model }` without leaking secrets. |

### AI Reads, Deterministic Code Decides

Large language models excel at multimodal OCR and culinary translation, **not** clinical rule enforcement. AllergyMenu separates responsibilities cleanly:

1. **Gemini Multimodal Extraction:** Reads the photographed menu (`image/jpeg`, `png`, `webp`, `heic`) and returns structured ingredients, hidden culinary risks, confidence scores, and readability booleans. Client uploads in `src/pages/ScanPage.tsx` are automatically downscaled (`<= 1600px`) before submission to stay fast and comfortably below serverless payload limits.
2. **Deterministic Safety Engine (`src/utils/safetyEngine.ts`):** Pure, unit-tested TypeScript evaluates every dish against the diner's Allergy Passport (`src/data/allergenDictionary.ts`), allergen synonyms, strict cross-contact preferences, and OCR readability/confidence thresholds to assign **`Safe`**, **`Ask`**, or **`Avoid`**.
3. **Output Guardrails (`sanitizeSafetyCopy`):** Ensures neither AI responses nor UI copy ever claim a dish is *"100% safe"*, *"completely safe"*, or *"guaranteed"*.

---

## Key Features

- **Personal Allergy Passport (`/profile`):** Configure allergens via quick-pick chips, free-text input with live synonym detection, optional Web Speech voice input, severity level (`anaphylactic`, `high`, `moderate`, `intolerance`), EpiPen status, and strict cross-contact mode—persisted locally in `localStorage`. Ships with a pre-loaded traveler demo profile (`Jawad Ahmed`).
- **Live Camera, Upload & Instant Demos (`/scan`):** Rear-camera viewfinder (`getUserMedia`) with torch/camera-flip controls, drag-and-drop photo upload, and instant offline-capable **Sample Thai Menu** and **Sample Urdu (`اردو`) Menu** demos.
- **Full Urdu (`اردو`) & Thai Script Support:** Calibrated Nastaliq (`Noto Nastaliq Urdu`) RTL rendering for Urdu menus and waiter cards alongside `Noto Sans Thai` and logical CSS directional dividers.
- **Interactive Dish Inspector & AI Dish Advisor (`/results`):** Filter dishes by `Safe`, `Ask`, or `Avoid`, inspect OCR confidence and hidden components, and ask dish-specific follow-up questions in an accessible modal drawer.
- **Custom Audible Safety Alerts (`Avoid` & `Ask`):** Built-in Web Audio API synthesizer (`src/utils/verdictAlerts.ts`) plays distinct acoustic warning patterns (`High-clarity`, `Noisy venue boost`, or `Soft chime`) for `Avoid` and `Ask` verdicts—designed to cut through noisy restaurants, with per-dish replay and mute controls persisted in `localStorage`.
- **Table-Ready Waiter Card (`/waiter-card`):** High-contrast server card in 20+ languages with Web Speech pronunciation playback, copy-to-clipboard, and print-friendly styling.
- **Built-in Deterministic Test Suite & Accessibility:** Run live safety-engine self-tests inside the app (`SafetyTestsModal.tsx`) or via `npm test`, with keyboard skip-links, dialog focus restoration, `prefers-reduced-motion` support, and high-contrast semantic status badges (`✓ Safe`, `? Ask`, `✕ Avoid`).

---

## Environment Variables & Model Configuration

AllergyMenu defaults to **`gemini-4-hydrogen`** on the Google Gemini API and also supports switching to Google AI Studio **Gemma** models via environment variables (`server/modelHelpers.ts`).

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | For live AI | — | Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey) (also accepts `GOOGLE_API_KEY`). Sample Thai & Urdu demos still work without a key. |
| `GOOGLE_AI_MODEL` | No | `gemini-4-hydrogen` | Override the Google AI model ID (also accepts `GEMMA_MODEL`, e.g., `gemma-3-27b-it`). When a `gemma-*` model is active, `server/apiApp.ts` automatically adapts system instructions and JSON parsing. |
| `APP_URL` | No | — | Public deployment URL. |

---

## Complete Project Folder & File Structure

Every directory and file in the repository is organized as follows:

```text
allergymenu/
├── .env.example                                  # Environment variable template (GEMINI_API_KEY, APP_URL)
├── .gitignore                                    # Git ignore rules (node_modules, dist, .env, etc.)
├── index.html                                    # Vite HTML shell, Google Fonts (Outfit, Manrope, JetBrains Mono, Noto Sans Thai, Noto Nastaliq Urdu), OpenGraph & Schema.org JSON-LD
├── metadata.json                                 # AI Studio applet metadata & server-side Gemini API capability declaration
├── package.json                                  # Project dependencies (@google/genai, React 19, Express, Tailwind v4, Zod) & npm scripts
├── README.md                                     # Hackathon overview, Gemini API architecture, folder guide, and deployment docs
├── server.ts                                     # Express + Vite middleware dev server (port 3000) and Node production static server
├── tsconfig.json                                 # TypeScript configuration and path aliases
├── vercel.json                                   # Vercel Vite build config, api/index.ts serverless timeout (30s), and API/SPA rewrites
├── vite.config.ts                                # Vite React + Tailwind CSS v4 plugin configuration and static asset copy hook
│
├── api/
│   └── index.ts                                  # Vercel Serverless Function entrypoint wrapping createApiApp()
│
├── server/
│   ├── apiApp.ts                                 # Express API factory (/api/health, /api/extract, /api/ask-dish, /api/waiter-card) using @google/genai
│   ├── modelHelpers.ts                           # Server-side API key/model resolution, Gemma prompt adapter, and balanced JSON extractor
│   └── modelHelpers.test.ts                      # Unit tests (node:test via tsx) for model resolution and JSON parsing edge cases
│
├── src/
│   ├── main.tsx                                  # React 19 root mount
│   ├── App.tsx                                   # HashRouter route map (/, /profile, /scan, /results, /waiter-card) wrapped in AllergyProvider
│   ├── index.css                                 # Tailwind CSS v4 theme tokens (Light/Dark), editorial grid background, scan sweep animations & reduced-motion rules
│   │
│   ├── assets/
│   │   └── images/
│   │       ├── hero_bangkok_dining_1796808889189.jpg   # Editorial dining hero scene with optical viewfinder overlay
│   │       ├── sample_thai_menu_1796808889062.jpg      # Bundled sample Thai restaurant menu image for instant demo scans
│   │       └── sample_urdu_menu_1796810659659.jpg      # Bundled sample Urdu (اردو) restaurant menu image for RTL demo scans
│   │
│   ├── components/
│   │   ├── Layout.tsx                            # Global top/mobile navigation shell, dark mode toggle, skip-to-content link, and disclaimer footer
│   │   ├── DishDetailDrawer.tsx                  # Accessible slide-over inspector for hidden ingredients, confidence, native phrase, and Gemini Dish Advisor chat
│   │   ├── SafetyTestsModal.tsx                  # Interactive modal running live deterministic safety rule checks with Escape & focus restoration
│   │   └── SafetyUI.tsx                          # Reusable semantic verdict badges (Safe/Ask/Avoid), allergen tags, and editorial surface primitives
│   │
│   ├── context/
│   │   └── AllergyContext.tsx                    # React context managing localStorage Allergy Passport (demo profile Jawad Ahmed), theme, and active menu scan
│   │
│   ├── data/
│   │   ├── allergenDictionary.ts                 # Canonical allergen taxonomy, culinary synonyms, hidden-risk keywords, and 20+ waiter-card templates
│   │   ├── sampleThaiMenu.ts                     # Offline-ready realistic Thai menu dataset for instant demo & verification
│   │   └── sampleUrduMenu.ts                     # Offline-ready realistic Urdu (اردو) RTL menu dataset for instant demo & verification
│   │
│   ├── pages/
│   │   ├── HomePage.tsx                          # Landing page with tagline, live viewfinder preview card, Bento grid, 3-step workflow, and sample triggers
│   │   ├── ProfilePage.tsx                       # Personal Allergy Passport editor (chips, free-text synonyms, voice input, severity, EpiPen, cross-contact)
│   │   ├── ScanPage.tsx                          # Camera viewfinder, drag-and-drop photo uploader, client image downscaling, and Sample Thai/Urdu triggers
│   │   ├── ResultsPage.tsx                       # Scanned menu verdict summary, Safe/Ask/Avoid tabs, dish cards, and Dish Inspector drawer trigger
│   │   └── WaiterCardPage.tsx                    # 20+ language server-ready allergy card with Gemini live translation, RTL Urdu support, speech, copy & print
│   │
│   ├── types/
│   │   └── allergy.ts                            # Shared TypeScript interfaces for DinerProfile, ExtractedDish, SafetyEvaluation, WaiterCard, and API responses
│   │
│   └── utils/
│       ├── safetyEngine.ts                       # Deterministic allergen classifier, OCR confidence gate, synonym matcher, and sanitizeSafetyCopy()
│       ├── safetyEngine.test.ts                  # Comprehensive unit test suite (tsx --test) verifying Safe/Ask/Avoid determinism and guardrails
│       ├── safetyDiagnostics.ts                  # Browser-callable test runner definitions powering SafetyTestsModal.tsx
│       ├── verdictAlerts.ts                      # Web Audio API tone presets & synthesizer for Avoid/Ask warnings in noisy venues
│       └── verdictAlerts.test.ts                 # Unit tests verifying Avoid/Ask tone contours, presets, and Safe silence rules
│
└── reference-skills/                             # Archived engineering & accessibility skill docs (reference-only checklists; not active AI Studio plugins)
    ├── INDEX.md                                  # Master index mapping all 15 external skills + AI Studio built-in equivalents
    ├── 01-frontend-ui-engineering/               # Frontend UI engineering guidelines
    ├── 02-frontend-design/                       # Editorial visual direction & anti-slop rules
    ├── 03-web-design-guidelines/                 # Web interface accessibility, focus, and motion checklist
    ├── 04-keyboard-accessibility/                # Keyboard navigation, skip links, and focus restoration rules
    ├── 05-material-design-3-ui-skill/            # Elevation, touch-target, and semantic contrast tokens
    ├── 06-better-layout/                         # Optical alignment, spacing rhythm, and container hierarchy
    ├── 07-test-driven-development/               # Red-green-refactor unit test discipline
    ├── 08-typescript-react-nextjs-patterns/      # Strict TypeScript & modular React architecture
    ├── 09-react-best-practices/                  # React hook hygiene and rendering performance
    ├── 10-composition-patterns/                  # Compound components and clean context providers
    ├── 11-gemini-api-dev/                        # @google/genai SDK & structured output reference
    ├── 12-accessibility-lead/                    # WCAG AA/AAA landmark and live-region checklist
    ├── 13-playwright-cli/                        # Playwright CLI browser verification guide
    ├── 14-playwright-patterns-skill/             # Role-based locator & flake-free E2E patterns
    └── 15-seo-audit-skill/                       # OpenGraph, meta, and Schema.org audit reference
```

---

## Local Development

### Prerequisites
- **Node.js** `>= 20`
- **npm** `>= 10`

### Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Edit .env and add your Google AI Studio GEMINI_API_KEY
# (Optional) Set GOOGLE_AI_MODEL="gemma-3-27b-it" to run with a Gemma model

# 3. Start full-stack dev server (Express API + Vite HMR-free dev middleware on port 3000)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts `server.ts` serving `/api/*` and the Vite React frontend on port `3000`. |
| `npm run build` | Builds the production Vite frontend bundle into `dist/`. |
| `npm start` | Runs `server.ts` in production mode serving `dist/` and `/api/*`. |
| `npm run lint` | Runs strict TypeScript type checking (`tsc --noEmit`). |
| `npm test` | Runs unit tests for the deterministic safety engine and server model helpers (`tsx --test`). |

---

## Deploy to Vercel

This repository is pre-configured for one-click deployment on **Vercel** via `vercel.json` and `/api/index.ts`.

### Option 1: Vercel Dashboard (GitHub / GitLab / Bitbucket)

1. Push this repository to your Git provider.
2. Open [vercel.com/new](https://vercel.com/new) and import the project.
3. Vercel automatically detects `vercel.json`:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Serverless Function:** `api/index.ts` (`maxDuration: 30`s)
4. Add your **Environment Variables** in **Project Settings → Environment Variables**:
   - `GEMINI_API_KEY` = your Google AI Studio Gemini API key
   - `GOOGLE_AI_MODEL` = optional model override (omit to use default `gemini-4-hydrogen`)
5. Click **Deploy**, then verify `https://<your-project>.vercel.app/api/health`.

### Option 2: Vercel CLI

```bash
npm install -g vercel
vercel
vercel env add GEMINI_API_KEY production
vercel --prod
```

---

## Privacy & Safety Guarantees

- **Zero Stored Menu Photos:** Uploaded photos stay strictly in transient request memory when sent to the Gemini API—no menu images or scan histories are written to any database.
- **Zero Client API Key Exposure:** `@google/genai` is imported and executed solely inside `/server/apiApp.ts`, never bundled into `dist/`.
- **Offline-Ready Demo Fallbacks:** Sample Thai and Urdu (`اردو`) scans plus built-in Waiter Card templates work without an API key so judges and travelers can explore every screen immediately.
