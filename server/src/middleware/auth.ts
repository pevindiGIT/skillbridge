import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme !== "Bearer" || !token) throw new HttpError(401, "Missing or malformed Authorization header");

  try {
    const { sub } = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
    const id = Number(sub);
    if (!Number.isInteger(id)) throw new Error("bad sub");
    req.userId = id;
    next();
  } catch {
    throw new HttpError(401, "Invalid or expired token");
  }
};
