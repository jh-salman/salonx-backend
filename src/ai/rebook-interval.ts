/** AI call 3 — rebook interval suggestion (stub). */
export async function suggestRebookInterval(_input: Record<string, unknown>): Promise<{
  interval_days: number;
  suggested_service: string;
}> {
  return { interval_days: 42, suggested_service: "" };
}
