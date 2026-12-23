import type { Request, Response } from "express";
import type { RoadmapItemStatus, UserProjectStatus } from "../generated/prisma/enums.js";
import * as svc from "../services/roadmap.service.js";
import { HttpError } from "../utils/httpError.js";

const ITEM_STATUSES = ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"] as const;
const MAX_INT = 2147483647;

function idParam(value: unknown, name: string) {
  const raw = String(value);
  const n = Number(raw);
  if (!/^\d+$/.test(raw) || n < 1 || n > MAX_INT) throw new HttpError(400, `${name} must be a positive integer`);
  return n;
}

function status<T extends string>(value: unknown): T {
  if (typeof value !== "string" || !(ITEM_STATUSES as readonly string[]).includes(value)) {
    throw new HttpError(400, `status must be one of ${ITEM_STATUSES.join(", ")}`);
  }
  return value as T;
}

export async function getRoadmap(req: Request, res: Response) {
  res.json({ roadmap: await svc.getRoadmap(req.userId!) });
}

export async function updateItem(req: Request, res: Response) {
  const itemId = idParam(req.params.itemId, "itemId");
  const item = await svc.updateRoadmapItem(req.userId!, itemId, status<RoadmapItemStatus>(req.body?.status));
  res.json({ item });
}

export async function recommendations(req: Request, res: Response) {
  res.json({ projects: await svc.recommendProjects(req.userId!) });
}

export async function listProjects(req: Request, res: Response) {
  res.json({ projects: await svc.listUserProjects(req.userId!) });
}

export async function setProjectStatus(req: Request, res: Response) {
  const projectId = idParam(req.params.projectId, "projectId");
  res.json({ project: await svc.setProjectStatus(req.userId!, projectId, status<UserProjectStatus>(req.body?.status)) });
}
