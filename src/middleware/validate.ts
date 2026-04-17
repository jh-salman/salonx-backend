import type { NextFunction, Request, Response } from "express";
import type { z } from "zod";
import { HttpError } from "./http-error.js";

/** Validate `req.body` with a Zod schema; replaces body with parsed value. */
export function validateBody<S extends z.ZodType>(schema: S) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      next(
        new HttpError(400, "VALIDATION_ERROR", JSON.stringify(parsed.error.flatten())),
      );
      return;
    }
    req.body = parsed.data;
    next();
  };
}
