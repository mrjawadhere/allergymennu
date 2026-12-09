export const DEFAULT_GOOGLE_AI_MODEL = 'gemini-4-hydrogen';

export function resolveGoogleAiApiKey(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const key = env.GEMINI_API_KEY?.trim() || env.GOOGLE_API_KEY?.trim();
  return key ? key : undefined;
}

export function resolveGoogleAiModel(env: NodeJS.ProcessEnv = process.env): string {
  const model = env.GOOGLE_AI_MODEL?.trim() || env.GEMMA_MODEL?.trim();
  return model ? model : DEFAULT_GOOGLE_AI_MODEL;
}

export function isGemmaModel(model: string): boolean {
  return model.toLowerCase().includes('gemma');
}

export function buildGemmaPrompt(systemInstruction: string, userPrompt: string): string {
  return `${systemInstruction.trim()}\n\n${userPrompt.trim()}\n\nReturn ONLY raw valid JSON matching the requested schema. Do not wrap in commentary.`;
}

/**
 * Extracts and parses a JSON object from raw model output, handling optional
 * Markdown code fences (```json ... ```) and surrounding prose that Gemma
 * models may emit when strict responseSchema is unavailable.
 */
export function extractJsonFromModelText(rawText: string): unknown {
  const trimmed = (rawText ?? '').trim();
  if (!trimmed) {
    throw new Error('EMPTY_MODEL_RESPONSE');
  }

  // Strip ```json ... ``` or ``` ... ``` fences if present
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    // Fallback: locate the outermost balanced JSON object while respecting strings
    const start = candidate.indexOf('{');
    if (start === -1) {
      throw new Error('NO_JSON_OBJECT_FOUND');
    }

    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let i = start; i < candidate.length; i++) {
      const ch = candidate[i];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === '\\' && inString) {
        escaped = true;
        continue;
      }
      if (ch === '"') {
        inString = !inString;
        continue;
      }
      if (!inString) {
        if (ch === '{') depth++;
        else if (ch === '}') {
          depth--;
          if (depth === 0) {
            return JSON.parse(candidate.slice(start, i + 1));
          }
        }
      }
    }

    throw new Error('UNBALANCED_JSON_OBJECT');
  }
}
