# Reference Agent Skills Index (Not Active in AI Studio Runtime)

> **Important Status Notice:** Google AI Studio Build mode runs with a platform-managed built-in `<skills>` registry and does not support installing or activating third-party GitHub Agent Skills at runtime.  
> All files in this `reference-skills/` folder are **saved reference documentation only** (official `SKILL.md` instructions and reference docs copied cleanly without executing third-party installer scripts).

## AI Studio Skill Availability Summary

- **Already Built In & Active in AI Studio Build:**
  - **`gemini-api` & `gemini-interactions-api`** (equivalent to `google-gemini/gemini-skills` → `gemini-api-dev`)
  - **`frontend-design`** (AI Studio built-in design constitution & domain guidelines)
  - **`computer-use`** (AI Studio built-in Playwright CLI browser automation skill, equivalent to `microsoft/playwright-cli` → `playwright-cli`)
  - **`applet-seo`** (AI Studio built-in SEO, OpenGraph, and JSON-LD structured data skill)
- **Saved as Project References Only (Cannot Be Activated as Runtime Skills in AI Studio):**
  - All 15 external skills listed below are archived in `/reference-skills/` for engineering reference and audit checklists.

---

## Index of All 15 Referenced Skills

| # | Skill | Repository & Official URL | Purpose | AI Studio Built-In Status | Local Reference Folder |
| --- | --- | --- | --- | --- | --- |
| 1 | `frontend-ui-engineering` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Production frontend architecture, layout precision, responsive states, and UI craftsmanship | Reference only (covered partially by built-in `frontend-design`) | [`01-frontend-ui-engineering`](./01-frontend-ui-engineering/SKILL.md) |
| 2 | `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills) | Distinctive visual direction, typography pairing, spatial discipline, and anti-AI-slop rules | Built-in AI Studio equivalent (`frontend-design`) + reference copy | [`02-frontend-design`](./02-frontend-design/SKILL.md) |
| 3 | `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | Vercel Web Interface Guidelines audit for accessibility, focus, forms, typography, and motion | Reference only | [`03-web-design-guidelines`](./03-web-design-guidelines/SKILL.md) |
| 4 | `keyboard` | [mgifford/accessibility-skills](https://github.com/mgifford/accessibility-skills) | Keyboard navigation, focus management, roving tabindex, escape/trap rules, and WCAG focus rings | Reference only | [`04-keyboard-accessibility`](./04-keyboard-accessibility/SKILL.md) |
| 5 | `material-design-3-ui-skill` | [skydashnet/material-design-3-ui-skill](https://github.com/skydashnet/material-design-3-ui-skill) | Material Design 3 elevation, spacing tokens, touch targets, and color role contrast | Reference only | [`05-material-design-3-ui-skill`](./05-material-design-3-ui-skill/SKILL.md) |
| 6 | `better-layout` | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | Deliberate spacing rhythm, optical alignment, container hierarchy, and grid breathing room | Reference only | [`06-better-layout`](./06-better-layout/SKILL.md) |
| 7 | `test-driven-development` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | Red-green-refactor unit testing discipline for pure domain logic and edge cases | Reference only | [`07-test-driven-development`](./07-test-driven-development/SKILL.md) |
| 8 | `typescript-react-nextjs-patterns` | [leejpsd/typescript-react-nextjs-patterns](https://github.com/leejpsd/typescript-react-nextjs-patterns) | Strict TypeScript typing, React hook boundaries, and modular component architecture | Reference only | [`08-typescript-react-nextjs-patterns`](./08-typescript-react-nextjs-patterns/SKILL.md) |
| 9 | `react-best-practices` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | Vercel React performance engineering, memoization, bundle hygiene, and re-render avoidance | Reference only | [`09-react-best-practices`](./09-react-best-practices/SKILL.md) |
| 10 | `composition-patterns` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | Compound components, context providers, and avoiding boolean-prop explosion | Reference only | [`10-composition-patterns`](./10-composition-patterns/SKILL.md) |
| 11 | `gemini-api-dev` | [google-gemini/gemini-skills](https://github.com/google-gemini/gemini-skills) | Official `@google/genai` SDK integration patterns, structured outputs, and multimodal API calls | **Already built in** as `gemini-api` (+ reference copy) | [`11-gemini-api-dev`](./11-gemini-api-dev/SKILL.md) |
| 12 | `accessibility-lead` | [Community-Access/accessibility-agents](https://github.com/Community-Access/accessibility-agents) | WCAG AA/AAA coordination, semantic landmarks, live regions, and screen-reader verification | Reference only | [`12-accessibility-lead`](./12-accessibility-lead/SKILL.md) |
| 13 | `playwright-cli` | [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli) | Browser automation, snapshots, DOM/console checks, and screenshot testing via `playwright-cli` | **Already built in** as `computer-use` (+ reference copy) | [`13-playwright-cli`](./13-playwright-cli/SKILL.md) |
| 14 | `playwright-patterns-skill` | [LambdaTest/agent-skills](https://github.com/LambdaTest/agent-skills) | End-to-end Playwright test patterns, role-based locators, assertions, and flake prevention | Reference only | [`14-playwright-patterns-skill`](./14-playwright-patterns-skill/SKILL.md) |
| 15 | `seo-audit-skill` | [seo-skills/seo-audit-skill](https://github.com/seo-skills/seo-audit-skill) | Technical & on-page SEO audit, canonical metadata, OpenGraph, and Schema.org structured data | **Already built in** as `applet-seo` (+ reference copy) | [`15-seo-audit-skill`](./15-seo-audit-skill/SKILL.md) |
