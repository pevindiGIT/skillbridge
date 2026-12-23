import bcrypt from "bcryptjs";
import prisma from "../config/prisma.js";
import { Prisma } from "../generated/prisma/client.js";
import { HttpError } from "../utils/httpError.js";

const profileSelect = {
  id: true,
  email: true,
  name: true,
  createdAt: true,
  updatedAt: true,
  targetCareer: { select: { id: true, name: true, slug: true } },
} as const;

async function verifyPassword(userId: number, password: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { password: true } });
  if (!user) throw new HttpError(401, "User no longer exists");
  if (!(await bcrypt.compare(password, user.password))) throw new HttpError(403, "Current password is incorrect");
}

export async function getProfile(userId: number) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: profileSelect });
  if (!user) throw new HttpError(401, "User no longer exists");
  return user;
}

export async function updateProfile(
  userId: number,
  data: { name?: string | null; email?: string },
  currentPassword?: string,
) {
  if (data.email !== undefined) {
    const current = await getProfile(userId);
    if (data.email !== current.email) {
      if (!currentPassword) throw new HttpError(400, "currentPassword is required to change email");
      await verifyPassword(userId, currentPassword);
    } else {
      delete data.email;
    }
  }
  try {
    return await prisma.user.update({ where: { id: userId }, data, select: profileSelect });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new HttpError(409, "Email already registered");
    }
    throw err;
  }
}

export async function changePassword(userId: number, currentPassword: string, newPassword: string) {
  await verifyPassword(userId, currentPassword);
  await prisma.user.update({ where: { id: userId }, data: { password: await bcrypt.hash(newPassword, 12) } });
}

// cascades to the user's skills, roadmaps, progress and projects via the schema's onDelete rules
export async function deleteAccount(userId: number, password: string) {
  await verifyPassword(userId, password);
  await prisma.user.delete({ where: { id: userId } });
}
