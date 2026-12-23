import type { Request, Response } from "express";
import * as svc from "../services/dashboard.service.js";
import { HttpError } from "../utils/httpError.js";

function intQuery(value: unknown, name: string, min: number, max: number, fallback?: number) {
  if (value === undefined) return fallback;
  const n = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : NaN;
  if (!Number.isInteger(n) || n < min || n > max) throw new HttpError(400, `${name} must be an integer from ${min} to ${max}`);
  return n;
}

export async function dashboard(req: Request, res: Response) {
  res.json(await svc.getDashboard(req.userId!));
}

export async function progress(req: Request, res: Response) {
  const limit = intQuery(req.query.limit, "limit", 1, 100, 20)!;
  const offset = intQuery(req.query.offset, "offset", 0, 2147483647, 0)!;
  const skillId = intQuery(req.query.skillId, "skillId", 1, 2147483647);
  res.json(await svc.getProgressHistory(req.userId!, { limit, offset, skillId }));
}

export async function logProgress(req: Request, res: Response) {
  const { skillId, minutesSpent, note, date } = req.body ?? {};

  if (skillId !== undefined && (!Number.isInteger(skillId) || skillId < 1 || skillId > 2147483647)) {
    throw new HttpError(400, "skillId must be a positive integer");
  }
  if (!Number.isInteger(minutesSpent) || minutesSpent < 1 || minutesSpent > 1440) {
    throw new HttpError(400, "minutesSpent must be an integer from 1 to 1440");
  }
  if (note !== undefined && (typeof note !== "string" || note.length > 1000)) {
    throw new HttpError(400, "note must be a string of at most 1000 characters");
  }
  let loggedAt: Date | undefined;
  if (date !== undefined) {
    loggedAt = typeof date === "string" ? new Date(date) : new Date(NaN);
    if (Number.isNaN(loggedAt.getTime())) throw new HttpError(400, "date must be a valid ISO 8601 date");
    if (loggedAt.getTime() > Date.now()) throw new HttpError(400, "date cannot be in the future");
  }

  const entry = await svc.logProgress(req.userId!, { skillId, minutesSpent, note: note?.trim() || undefined, loggedAt });
  res.status(201).json({ entry });
}
