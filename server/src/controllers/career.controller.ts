import type { Request, Response } from "express";
import * as careers from "../services/career.service.js";
import { HttpError } from "../utils/httpError.js";

function idParam(req: Request) {
  const raw = String(req.params.id);
  const id = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id > 2147483647 || id < 1) {
    throw new HttpError(400, "id must be a positive integer");
  }
  return id;
}

export async function list(_req: Request, res: Response) {
  res.json({ careers: await careers.listCareers() });
}

export async function get(req: Request, res: Response) {
  res.json({ career: await careers.getCareer(idParam(req)) });
}

export async function skillsOf(req: Request, res: Response) {
  res.json({ skills: await careers.getCareerSkills(idParam(req)) });
}

export async function listSkills(_req: Request, res: Response) {
  res.json({ skills: await careers.listSkills() });
}
