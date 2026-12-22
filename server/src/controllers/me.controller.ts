import type { Request, Response } from "express";
import * as svc from "../services/userSkill.service.js";
import { HttpError } from "../utils/httpError.js";

const MAX_INT = 2147483647;

function posInt(value: unknown, name: string) {
  const n = typeof value === "string" ? (/^\d+$/.test(value) ? Number(value) : NaN) : value;
  if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > MAX_INT) {
    throw new HttpError(400, `${name} must be a positive integer`);
  }
  return n;
}

function level(value: unknown) {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 4) {
    throw new HttpError(400, "level must be an integer from 0 (Not Learned) to 4 (Advanced)");
  }
  return value;
}

export async function listSkills(req: Request, res: Response) {
  res.json({ skills: await svc.listUserSkills(req.userId!) });
}

export async function addSkill(req: Request, res: Response) {
  const skillId = posInt(req.body?.skillId, "skillId");
  const lvl = level(req.body?.level ?? 0);
  res.status(201).json({ skill: await svc.addUserSkill(req.userId!, skillId, lvl) });
}

export async function updateSkill(req: Request, res: Response) {
  const skillId = posInt(req.params.skillId, "skillId");
  res.json({ skill: await svc.updateUserSkill(req.userId!, skillId, level(req.body?.level)) });
}

export async function deleteSkill(req: Request, res: Response) {
  await svc.deleteUserSkill(req.userId!, posInt(req.params.skillId, "skillId"));
  res.status(204).end();
}

export async function getCareer(req: Request, res: Response) {
  res.json({ career: await svc.getTargetCareer(req.userId!) });
}

export async function setCareer(req: Request, res: Response) {
  const raw = req.body?.careerId;
  const careerId = raw === null ? null : posInt(raw, "careerId");
  res.json({ career: await svc.setTargetCareer(req.userId!, careerId) });
}

export async function analysis(req: Request, res: Response) {
  const q = req.query.careerId;
  const careerId = q === undefined ? undefined : posInt(q, "careerId");
  res.json(await svc.analyze(req.userId!, careerId));
}
