/**
 * Structured logs for production aggregators (Datadog, CloudWatch, etc.).
 * Search by `event` field.
 */
export function monitoringLog(
  event: string,
  payload: Record<string, unknown>,
  level: "error" | "warn" = "error",
): void {
  const line = JSON.stringify({
    event,
    ts: new Date().toISOString(),
    ...payload,
  });
  if (level === "warn") {
    console.warn(line);
  } else {
    console.error(line);
  }
}
