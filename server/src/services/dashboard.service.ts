import prisma from "../config/prisma.js";
import { Prisma } from "../generated/prisma/client.js";
import { HttpError } from "../utils/httpError.js";
import { analyze, getTargetCareer } from "./userSkill.service.js";
import { getRoadmap, listUserProjects } from "./roadmap.service.js";

export async function getDashboard(userId: number) {
  const [targetCareer, owned, projects] = await Promise.all([
    getTargetCareer(userId),
    prisma.userSkill.findMany({ where: { userId }, select: { level: true } }),
    listUserProjects(userId),
  ]);

  const analysis = targetCareer ? await analyze(userId, targetCareer.id) : null;

  // Loading the roadmap also syncs it with the current gaps, so these numbers match the Roadmap page.
  const roadmap = targetCareer ? await getRoadmap(userId) : null;

  const completedProjects = projects.filter((p) => p.status === "COMPLETED");

  return {
    targetCareer: targetCareer && { id: targetCareer.id, name: targetCareer.name, slug: targetCareer.slug },
    readinessPercent: analysis?.readinessPercent ?? null,
    skills: {
      total: owned.length,
      learned: owned.filter((s) => s.level > 0).length,
      missing: analysis?.missingSkills.length ?? 0,
      gaps: analysis?.skillGaps.length ?? 0,
    },
    topSkillGaps: analysis?.skillGaps.slice(0, 5) ?? [],
    roadmap: roadmap && roadmap.progress,
    projects: {
      tracked: projects.length,
      inProgress: projects.filter((p) => p.status === "IN_PROGRESS").length,
      completed: completedProjects.length,
      completedProjects: completedProjects.map((p) => ({ ...p.project, completedAt: p.completedAt })),
    },
  };
}

const progressSelect = {
  id: true,
  minutesSpent: true,
  note: true,
  loggedAt: true,
  skill: { select: { id: true, name: true, slug: true } },
} as const;

export async function logProgress(
  userId: number,
  data: { skillId?: number; minutesSpent: number; note?: string; loggedAt?: Date },
) {
  try {
    return await prisma.userProgress.create({ data: { ...data, userId }, select: progressSelect });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
      throw new HttpError(404, "Skill not found");
    }
    throw err;
  }
}

export async function getProgressHistory(userId: number, opts: { limit: number; offset: number; skillId?: number }) {
  const where = { userId, ...(opts.skillId !== undefined ? { skillId: opts.skillId } : {}) };
  const [entries, total, sum] = await Promise.all([
    prisma.userProgress.findMany({
      where,
      orderBy: [{ loggedAt: "desc" }, { id: "desc" }],
      take: opts.limit,
      skip: opts.offset,
      select: progressSelect,
    }),
    prisma.userProgress.count({ where }),
    prisma.userProgress.aggregate({ where, _sum: { minutesSpent: true } }),
  ]);
  return { entries, total, totalMinutes: sum._sum.minutesSpent ?? 0, limit: opts.limit, offset: opts.offset };
}
