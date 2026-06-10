import OpenAI from "openai";

/**
 * Single source of truth for the model name.
 * Swap this one constant if `gpt-5.5` is unavailable on the account — fall back
 * to the latest available multimodal reasoning model (e.g. "gpt-4o").
 */
export const REASONING_MODEL = process.env.OPENAI_MODEL ?? "gpt-5.5";

let client: OpenAI | null = null;

/**
 * Lazily instantiate the OpenAI client so the module can be imported at build
 * time (e.g. Next.js page-data collection) without the API key being present.
 */
export function getOpenAI(): OpenAI {
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}
