/**
 * Ghost Notes AI — OpenAI when `OPENAI_API_KEY` is set; otherwise deterministic rules.
 * Contract: `SALON_X_ENGINE_01_GHOST_NOTES_MASTER_BUILD_REFERENCE.md`.
 */

import { z } from "zod";
import { env } from "../../config/env.js";
import { getOpenAI, openaiModel } from "../../lib/openai.js";

export type FollowUpQuestionsInput = {
  last_service?: string;
  days_since_last_visit?: number;
  formula_notes?: string;
  client_notes?: string;
};

export type CareInstructionsInput = {
  services_performed?: string[];
  back_bar_products?: string[];
  client_notes?: string;
};

export type RebookIntervalInput = {
  service_type?: string;
  visit_history?: { startAt?: string }[];
};

export type AiSource = "openai" | "rules";

const followUpJsonSchema = z.object({
  questions: z.array(z.string().min(1).max(500)).min(3).max(5),
});

const rebookJsonSchema = z.object({
  interval_days: z.number().int().min(7).max(520),
  suggested_service: z.string().min(1).max(300),
});

/** Rule-based fallback (sync) — used when API key missing or OpenAI errors. */
export const ghostNotesAiRules = {
  followUpQuestions(input: FollowUpQuestionsInput): string[] {
    const svc = (input.last_service ?? "your last service").trim() || "your last service";
    const days = input.days_since_last_visit;
    const formula = (input.formula_notes ?? "").trim();
    const notes = (input.client_notes ?? "").trim();

    const q1 =
      typeof days === "number" && days >= 45
        ? `It's been about ${days} days — how is ${svc} holding up between visits?`
        : `Since we last did ${svc}, what changes have you noticed in shine or tone?`;

    const q2 = formula
      ? `Your formula notes mention "${formula.slice(0, 80)}${formula.length > 80 ? "…" : ""}" — still accurate?`
      : "Any dryness, breakage, or scalp sensitivity we should adjust for today?";

    const q3 = notes
      ? `You noted "${notes.slice(0, 100)}${notes.length > 100 ? "…" : ""}" — still the priority?`
      : "Same length and shape as last time, or are you open to a refresh?";

    return [q1, q2, q3];
  },

  careInstructions(input: CareInstructionsInput): string {
    const services = input.services_performed?.filter(Boolean) ?? [];
    const products = input.back_bar_products?.filter(Boolean) ?? [];
    const extra = (input.client_notes ?? "").trim();

    const lines: string[] = [];
    if (services.length) {
      lines.push(`After ${services.join(", ")}, rinse with cool water and use sulfate-free shampoo every 2–3 days.`);
    } else {
      lines.push("Use a gentle, sulfate-free shampoo; avoid overwashing in the first 48 hours.");
    }
    if (products.length) {
      lines.push(`Recommended home care: ${products.join(", ")}.`);
    }
    lines.push("Heat style on low; UV protection if you're in direct sun.");
    if (extra) {
      lines.push(`Note for this guest: ${extra.slice(0, 300)}${extra.length > 300 ? "…" : ""}`);
    }
    return lines.join(" ");
  },

  rebookInterval(input: RebookIntervalInput): { interval_days: number; suggested_service: string } {
    const svc = (input.service_type ?? "Maintenance trim").trim() || "Maintenance trim";
    const visits = input.visit_history?.length ?? 0;
    const base = svc.toLowerCase().includes("color") ? 42 : svc.toLowerCase().includes("cut") ? 56 : 49;
    const interval_days = Math.max(28, Math.round(base - Math.min(visits, 3) * 3));
    return { interval_days, suggested_service: svc };
  },
};

function logOpenAiFailure(context: string, err: unknown) {
  if (env.NODE_ENV === "development") {
    console.warn(`[ghost-notes-ai] ${context}`, err);
  }
}

async function followUpOpenAI(input: FollowUpQuestionsInput): Promise<string[] | null> {
  const openai = getOpenAI();
  if (!openai) return null;

  const completion = await openai.chat.completions.create({
    model: openaiModel(),
    temperature: 0.35,
    max_tokens: 500,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You help hairstylists in a salon app. Reply with JSON only: {\"questions\":[\"...\",\"...\",\"...\"]} — exactly three short, natural follow-up questions the stylist can ask the client. Be specific to the context. No markdown.",
      },
      {
        role: "user",
        content: JSON.stringify(input),
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content?.trim();
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
  const out = followUpJsonSchema.safeParse(parsed);
  if (!out.success) return null;
  return out.data.questions.slice(0, 3);
}

async function careOpenAI(input: CareInstructionsInput): Promise<string | null> {
  const openai = getOpenAI();
  if (!openai) return null;

  const completion = await openai.chat.completions.create({
    model: openaiModel(),
    temperature: 0.35,
    max_tokens: 600,
    messages: [
      {
        role: "system",
        content:
          "You write concise, friendly at-home hair care instructions for salon clients. Plain text only, 2–5 short sentences. No markdown, no bullet labels unless natural.",
      },
      {
        role: "user",
        content: `Context JSON: ${JSON.stringify(input)}`,
      },
    ],
  });

  const text = completion.choices[0]?.message?.content?.trim();
  return text && text.length > 0 ? text : null;
}

async function rebookOpenAI(input: RebookIntervalInput): Promise<{ interval_days: number; suggested_service: string } | null> {
  const openai = getOpenAI();
  if (!openai) return null;

  const completion = await openai.chat.completions.create({
    model: openaiModel(),
    temperature: 0.25,
    max_tokens: 200,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          'Reply with JSON only: {"interval_days": number (days until next recommended booking, 14–120), "suggested_service": string (short service name)}. Base on typical salon cadence for the service type.',
      },
      {
        role: "user",
        content: JSON.stringify(input),
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content?.trim();
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
  const out = rebookJsonSchema.safeParse(parsed);
  return out.success ? out.data : null;
}

export const ghostNotesAiService = {
  async followUpQuestions(input: FollowUpQuestionsInput): Promise<{ questions: string[]; source: AiSource }> {
    try {
      const q = await followUpOpenAI(input);
      if (q && q.length === 3) {
        return { questions: q, source: "openai" };
      }
    } catch (e) {
      logOpenAiFailure("followUpQuestions", e);
    }
    return { questions: ghostNotesAiRules.followUpQuestions(input), source: "rules" };
  },

  async careInstructions(input: CareInstructionsInput): Promise<{ careInstructions: string; source: AiSource }> {
    try {
      const text = await careOpenAI(input);
      if (text) {
        return { careInstructions: text, source: "openai" };
      }
    } catch (e) {
      logOpenAiFailure("careInstructions", e);
    }
    return { careInstructions: ghostNotesAiRules.careInstructions(input), source: "rules" };
  },

  async rebookInterval(
    input: RebookIntervalInput,
  ): Promise<{ interval_days: number; suggested_service: string; source: AiSource }> {
    try {
      const row = await rebookOpenAI(input);
      if (row) {
        return { ...row, source: "openai" };
      }
    } catch (e) {
      logOpenAiFailure("rebookInterval", e);
    }
    return { ...ghostNotesAiRules.rebookInterval(input), source: "rules" };
  },
};
