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

const describeGap = (skillName: string, current: number, required: number) =>
  `Raise ${skillName} from level ${current} to level ${required}.`;

/**
 * Returns the roadmap for the user's target career, kept in step with their current skill gaps:
 * new gaps get a step at the end, steps for gaps that closed are dropped unless already started,
 * and the text of open steps shows the current level. The advisory lock makes concurrent first
 * requests wait for each other, so a user never ends up with two roadmaps for one career.
 */
export async function getRoadmap(userId: number) {
  const careerId = await targetCareerId(userId);
  // Read before taking the lock: analyze() needs its own connection, and waiting requests each hold one.
  const { career, skillGaps } = await analyze(userId, careerId);
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(${userId}::bigint)`;
    const existing = await tx.roadmap.findFirst({
      where: { userId, careerId },
      select: { id: true, items: { select: { id: true, order: true, status: true, skillId: true } } },
    });

    if (!existing) {
      await tx.roadmap.create({
        data: {
          userId,
          careerId,
          title: `${career.name} roadmap`,
          description: `Learning path generated from your skill gaps for ${career.name}.`,
          items: {
            create: skillGaps.map((g, i) => ({
              order: i + 1,
              skillId: g.skill.id,
              title: `Learn ${g.skill.name}`,
              description: describeGap(g.skill.name, g.currentLevel, g.requiredLevel),
            })),
          },
        },
      });
      return;
    }

    const gapBySkill = new Map(skillGaps.map((g) => [g.skill.id, g]));
    const closed = existing.items.filter((i) => i.skillId !== null && !gapBySkill.has(i.skillId) && i.status === "NOT_STARTED");
    if (closed.length) await tx.roadmapItem.deleteMany({ where: { id: { in: closed.map((i) => i.id) } } });

    for (const item of existing.items) {
      const gap = item.skillId === null ? undefined : gapBySkill.get(item.skillId);
      if (gap && item.status !== "COMPLETED") {
        await tx.roadmapItem.update({
          where: { id: item.id },
          data: { description: describeGap(gap.skill.name, gap.currentLevel, gap.requiredLevel) },
        });
      }
    }

    const covered = new Set(existing.items.map((i) => i.skillId));
    let order = Math.max(0, ...existing.items.map((i) => i.order));
    const added = skillGaps.filter((g) => !covered.has(g.skill.id));
    if (added.length) {
      await tx.roadmapItem.createMany({
        data: added.map((g) => ({
          roadmapId: existing.id,
          order: ++order,
          skillId: g.skill.id,
          title: `Learn ${g.skill.name}`,
          description: describeGap(g.skill.name, g.currentLevel, g.requiredLevel),
        })),
      });
    }
  });
  return withProgress(await prisma.roadmap.findFirstOrThrow({ where: { userId, careerId }, select: roadmapSelect }));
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
