import prisma from "../config/prisma.js";
import { HttpError } from "../utils/httpError.js";

const skillSelect = { id: true, name: true, slug: true, category: true, description: true } as const;
const requirementSelect = {
  requiredLevel: true,
  importance: true,
  skill: { select: skillSelect },
} as const;
const requirementOrder = [{ importance: "desc" }, { skillId: "asc" }] as const;

export const listCareers = () => prisma.career.findMany({ orderBy: { name: "asc" } });

export async function getCareer(id: number) {
  const career = await prisma.career.findUnique({
    where: { id },
    include: {
      requiredSkills: { select: requirementSelect, orderBy: [...requirementOrder] },
    },
  });
  if (!career) throw new HttpError(404, "Career not found");
  return career;
}

export async function getCareerSkills(id: number) {
  const career = await prisma.career.findUnique({
    where: { id },
    select: { requiredSkills: { select: requirementSelect, orderBy: [...requirementOrder] } },
  });
  if (!career) throw new HttpError(404, "Career not found");
  return career.requiredSkills;
}

export const listSkills = () =>
  prisma.skill.findMany({ select: skillSelect, orderBy: [{ category: "asc" }, { name: "asc" }] });
