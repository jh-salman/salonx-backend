import OpenAI from "openai";
import { env } from "../config/env.js";

let cached: OpenAI | null | undefined;

/** Returns a client when `OPENAI_API_KEY` is set; otherwise `null` (use rule-based AI). */
export function getOpenAI(): OpenAI | null {
  if (!env.OPENAI_API_KEY) {
    return null;
  }
  if (cached === undefined) {
    cached = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  }
  return cached;
}

export function openaiModel(): string {
  return env.OPENAI_MODEL ?? "gpt-4o-mini";
}
