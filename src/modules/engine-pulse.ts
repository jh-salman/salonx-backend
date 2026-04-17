import type { Response } from "express";

export type EnginePulseStatus = "ACTIVE" | "WARM" | "IDLE" | "DEGRADED";

/** Stable JSON shape for Brain `/pulse` polling (see `system/SALON_X_DEVELOPER_UPDATE_NOTE.md`). */
export function sendEnginePulse(
  res: Response,
  engine: string,
  opts?: { status?: EnginePulseStatus; metrics?: Record<string, number> },
) {
  res.json({
    engine,
    status: opts?.status ?? "IDLE",
    updatedAt: new Date().toISOString(),
    observations: [] as unknown[],
    metrics: (opts?.metrics ?? {}) as Record<string, number>,
  });
}
