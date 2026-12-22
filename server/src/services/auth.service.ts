import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { JWT_EXPIRES_IN, JWT_SECRET } from "../config/env.js";
import { Prisma } from "../generated/prisma/client.js";
import { HttpError } from "../utils/httpError.js";

const publicUser = { id: true, email: true, name: true, createdAt: true } as const;

export async function register(email: string, password: string, name?: string) {
  const hash = await bcrypt.hash(password, 12);
  try {
    return await prisma.user.create({
      data: { email, password: hash, name },
      select: publicUser,
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new HttpError(409, "Email already registered");
    }
    throw err;
  }
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  const ok = user && (await bcrypt.compare(password, user.password));
  if (!user || !ok) throw new HttpError(401, "Invalid email or password");

  const token = jwt.sign({ sub: String(user.id) }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
  const { password: _omit, ...safe } = user;
  return { token, user: { id: safe.id, email: safe.email, name: safe.name, createdAt: safe.createdAt } };
}

export async function getUser(id: number) {
  const user = await prisma.user.findUnique({ where: { id }, select: publicUser });
  if (!user) throw new HttpError(401, "User no longer exists");
  return user;
}
