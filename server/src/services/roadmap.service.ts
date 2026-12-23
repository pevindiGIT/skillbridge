import prisma from "../config/prisma.js";
import { Prisma, type ProjectDifficulty } from "../generated/prisma/client.js";
import type { RoadmapItemStatus, UserProjectStatus } from "../generated/prisma/enums.js";
import { HttpError } from "../utils/httpError.js";
import { analyze } from "./userSkill.service.js";

const skillSelect = { id: true, name: true, slug: true, category: true } as const;
const projectSelect = { id: true, title: true, slug: true, description: true, difficulty: true, estimatedHours: true } as const;
const itemSelect = {
  id: true,
  order: true,
  title: true,
  description: true,
  status: true,
  estimatedHours: true,
  skill: { select: skillSelect },
  project: { select: projectSelect },
} as const;

const code = (err: unknown) => (err instanceof Prisma.PrismaClientKnownRequestError ? err.code : undefined);

async function targetCareerId(userId: number) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { targetCareerId: true } });
  if (!user) throw new HttpError(401, "User no longer exists");
  if (user.targetCareerId == null) throw new HttpError(400, "No target career set; set one via PUT /api/me/career");
  return user.targetCareerId;
}

const withProgress = <T extends { items: { status: RoadmapItemStatus }[] }>(roadmap: T) => {
  const total = roadmap.items.length;
  const completed = roadmap.items.filter((i) => i.status === "COMPLETED").length;
  return { ...roadmap, progress: { completed, total, percent: total ? Math.round((completed / total) * 1000) / 10 : 0 } };
};

const roadmapSelect = {
  id: true,
  title: true,
  description: true,
  career: { select: { id: true, name: true, slug: true } },
  items: { select: itemSelect, orderBy: { order: "asc" } },
} as const;

// shortcut: roadmap is generated once per (user, career) from the gaps at that time and not refreshed; regenerate if gaps should be tracked.
export async function getRoadmap(userId: number) {
  const careerId = await targetCareerId(userId);
  const existing = await prisma.roadmap.findFirst({ where: { userId, careerId }, select: roadmapSelect });
  if (existing) return withProgress(existing);

  const { career, skillGaps } = await analyze(userId, careerId);
  const created = await prisma.roadmap.create({
    data: {
      userId,
      careerId,
      title: `${career.name} roadmap`,
      description: `Learning path generated from your skill gaps for ${career.name}.`,
      items: {
        create: skillGaps
          .sort((a, b) => b.importance * b.gap - a.importance * a.gap)
          .map((g, i) => ({
            order: i + 1,
            skillId: g.skill.id,
            title: `Learn ${g.skill.name}`,
            description: `Raise ${g.skill.name} from level ${g.currentLevel} to level ${g.requiredLevel}.`,
          })),
      },
    },
    select: roadmapSelect,
  });
  return withProgress(created);
}

export async function updateRoadmapItem(userId: number, itemId: number, status: RoadmapItemStatus) {
  // ownership is part of the where clause, so another user's item looks like a missing one
  const { count } = await prisma.roadmapItem.updateMany({
    where: { id: itemId, roadmap: { userId } },
    data: { status },
  });
  if (count === 0) throw new HttpError(404, "Roadmap item not found");
  return prisma.roadmapItem.findUniqueOrThrow({ where: { id: itemId }, select: itemSelect });
}

const projectUserSelect = { status: true, startedAt: true, completedAt: true, project: { select: projectSelect } } as const;

export const listUserProjects = (userId: number) =>
  prisma.userProject.findMany({ where: { userId }, select: projectUserSelect, orderBy: { updatedAt: "desc" } });

export async function setProjectStatus(userId: number, projectId: number, status: UserProjectStatus) {
  const now = new Date();
  const completedAt = status === "COMPLETED" ? now : null;
  try {
    const existing = await prisma.userProject.findUnique({
      where: { userId_projectId: { userId, projectId } },
      select: { startedAt: true },
    });
    const startedAt = status === "NOT_STARTED" ? null : (existing?.startedAt ?? now);
    return await prisma.userProject.upsert({
      where: { userId_projectId: { userId, projectId } },
      update: { status, completedAt, startedAt },
      create: { userId, projectId, status, completedAt, startedAt },
      select: projectUserSelect,
    });
  } catch (err) {
    if (code(err) === "P2003") throw new HttpError(404, "Project not found");
    throw err;
  }
}

const difficultyRank: Record<ProjectDifficulty, number> = { BEGINNER: 0, INTERMEDIATE: 1, ADVANCED: 2 };

export async function recommendProjects(userId: number) {
  const careerId = await targetCareerId(userId);
  const { readinessPercent } = await analyze(userId, careerId);
  const wanted = readinessPercent < 40 ? 0 : readinessPercent < 75 ? 1 : 2;

  const [projects, tracked, openItems] = await Promise.all([
    prisma.project.findMany({ where: { careerLinks: { some: { careerId } } }, select: projectSelect }),
    prisma.userProject.findMany({ where: { userId }, select: { projectId: true, status: true } }),
    prisma.roadmapItem.findMany({
      where: { roadmap: { userId, careerId }, projectId: { not: null }, status: { not: "COMPLETED" } },
      select: { projectId: true },
    }),
  ]);
  const status = new Map(tracked.map((t) => [t.projectId, t.status]));
  const onRoadmap = new Set(openItems.map((i) => i.projectId));

  return projects
    .map((p) => ({ ...p, status: status.get(p.id) ?? "NOT_STARTED", onRoadmap: onRoadmap.has(p.id) }))
    .filter((p) => p.status !== "COMPLETED")
    .sort(
      (a, b) =>
        Number(b.onRoadmap) - Number(a.onRoadmap) ||
        Math.abs(difficultyRank[a.difficulty] - wanted) - Math.abs(difficultyRank[b.difficulty] - wanted) ||
        a.id - b.id,
    );
}
