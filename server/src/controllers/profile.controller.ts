import type { Request, Response } from "express";
import * as svc from "../services/profile.service.js";
import { HttpError } from "../utils/httpError.js";
import { EMAIL_RE } from "./auth.controller.js";

const str = (v: unknown, field: string) => {
  if (typeof v !== "string" || !v) throw new HttpError(400, `${field} is required`);
  return v;
};

export async function getProfile(req: Request, res: Response) {
  res.json({ profile: await svc.getProfile(req.userId!) });
}

export async function updateProfile(req: Request, res: Response) {
  const { name, email, currentPassword } = req.body ?? {};
  const data: { name?: string | null; email?: string } = {};

  if (name !== undefined) {
    if (name !== null && (typeof name !== "string" || name.trim().length > 100)) {
      throw new HttpError(400, "name must be a string of at most 100 characters, or null");
    }
    data.name = name === null ? null : name.trim() || null;
  }
  if (email !== undefined) {
    const normalized = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!EMAIL_RE.test(normalized)) throw new HttpError(400, "Invalid email format");
    data.email = normalized;
  }
  if (Object.keys(data).length === 0) throw new HttpError(400, "Provide name and/or email to update");
  if (currentPassword !== undefined && typeof currentPassword !== "string") {
    throw new HttpError(400, "currentPassword must be a string");
  }

  res.json({ profile: await svc.updateProfile(req.userId!, data, currentPassword) });
}

export async function changePassword(req: Request, res: Response) {
  const current = str(req.body?.currentPassword, "currentPassword");
  const next = str(req.body?.newPassword, "newPassword");
  if (next.length < 8) throw new HttpError(400, "Password must be at least 8 characters");
  if (next === current) throw new HttpError(400, "New password must differ from the current one");
  await svc.changePassword(req.userId!, current, next);
  res.status(204).end();
}

export async function deleteAccount(req: Request, res: Response) {
  await svc.deleteAccount(req.userId!, str(req.body?.password, "password"));
  res.status(204).end();
}
