import prisma from "../config/prisma.js";
import { Prisma } from "../generated/prisma/client.js";
import { HttpError } from "../utils/httpError.js";
import { readinessPercent } from "./readiness.js";

const skillSelect = { id: true, name: true, slug: true, category: true } as const;
const userSkillSelect = { level: true, updatedAt: true, skill: { select: skillSelect } } as const;

const code = (err: unknown) => (err instanceof Prisma.PrismaClientKnownRequestError ? err.code : undefined);

export const listUserSkills = (userId: number) =>
  prisma.userSkill.findMany({ where: { userId }, select: userSkillSelect, orderBy: { skill: { name: "asc" } } });

export async function addUserSkill(userId: number, skillId: number, level: number) {
  try {
    return await prisma.userSkill.create({ data: { userId, skillId, level }, select: userSkillSelect });
  } catch (err) {
    if (code(err) === "P2002") throw new HttpError(409, "Skill already added; use PATCH to update its level");
    if (code(err) === "P2003") throw new HttpError(404, "Skill not found");
    throw err;
  }
}

export async function updateUserSkill(userId: number, skillId: number, level: number) {
  try {
    return await prisma.userSkill.update({
      where: { userId_skillId: { userId, skillId } },
      data: { level },
      select: userSkillSelect,
    });
  } catch (err) {
    if (code(err) === "P2025") throw new HttpError(404, "User skill not found");
    throw err;
  }
}

export async function deleteUserSkill(userId: number, skillId: number) {
  try {
    await prisma.userSkill.delete({ where: { userId_skillId: { userId, skillId } } });
  } catch (err) {
    if (code(err) === "P2025") throw new HttpError(404, "User skill not found");
    throw err;
  }
}

export async function setTargetCareer(userId: number, careerId: number | null) {
  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { targetCareerId: careerId },
      select: { targetCareer: true },
    });
    return user.targetCareer;
  } catch (err) {
    if (code(err) === "P2003") throw new HttpError(404, "Career not found");
    throw err;
  }
}

export async function getTargetCareer(userId: number) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { targetCareer: true } });
  return user?.targetCareer ?? null;
}

export async function analyze(userId: number, careerId?: number) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { targetCareerId: true } });
  if (!user) throw new HttpError(401, "User no longer exists");

  const id = careerId ?? user.targetCareerId;
  if (id == null) throw new HttpError(400, "No target career set; pass careerId or set one via PUT /api/me/career");

  const career = await prisma.career.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      slug: true,
      requiredSkills: { select: { skillId: true, requiredLevel: true, importance: true, skill: { select: skillSelect } } },
    },
  });
  if (!career) throw new HttpError(404, "Career not found");

  const owned = await prisma.userSkill.findMany({ where: { userId }, select: { skillId: true, level: true } });
  const levels = new Map(owned.map((o) => [o.skillId, o.level]));

  const rows = career.requiredSkills.map((r) => {
    const current = levels.get(r.skillId) ?? 0;
    return {
      skill: r.skill,
      currentLevel: current,
      requiredLevel: r.requiredLevel,
      importance: r.importance,
      gap: Math.max(r.requiredLevel - current, 0),
    };
  });

  return {
    career: { id: career.id, name: career.name, slug: career.slug },
    readinessPercent: readinessPercent(career.requiredSkills, levels),
    currentSkills: rows.filter((r) => r.currentLevel > 0),
    missingSkills: rows.filter((r) => r.currentLevel === 0),
    skillGaps: rows.filter((r) => r.gap > 0).sort((a, b) => b.importance * b.gap - a.importance * a.gap),
  };
}
