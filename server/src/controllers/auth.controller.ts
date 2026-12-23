import type { Request, Response } from "express";
import * as auth from "../services/auth.service.js";
import { HttpError } from "../utils/httpError.js";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function credentials(req: Request) {
  const { email, password, name } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    throw new HttpError(400, "email and password are required");
  }
  const normalized = email.trim().toLowerCase();
  if (!EMAIL_RE.test(normalized)) throw new HttpError(400, "Invalid email format");
  if (name !== undefined && typeof name !== "string") throw new HttpError(400, "name must be a string");
  return { email: normalized, password, name: name?.trim() || undefined };
}

export async function register(req: Request, res: Response) {
  const { email, password, name } = credentials(req);
  if (password.length < 8) throw new HttpError(400, "Password must be at least 8 characters");
  const user = await auth.register(email, password, name);
  res.status(201).json({ user });
}

export async function login(req: Request, res: Response) {
  const { email, password } = credentials(req);
  res.json(await auth.login(email, password));
}

export async function me(req: Request, res: Response) {
  res.json({ user: await auth.getUser(req.userId!) });
}
