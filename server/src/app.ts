import cors from "cors";
import express from "express";
import prisma from "./config/prisma.js";
import { errorHandler } from "./middleware/errorHandler.js";
import careerRoutes from "./routes/career.routes.js";
import skillRoutes from "./routes/skill.routes.js";
import meRoutes from "./routes/me.routes.js";
import authRoutes from "./routes/auth.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", database: "connected" });
  } catch {
    res.status(503).json({ status: "degraded", database: "disconnected" });
  }
});

app.use("/api/auth", authRoutes);

app.use("/api/me", meRoutes);
app.use("/api/careers", careerRoutes);
app.use("/api/skills", skillRoutes);

app.use(errorHandler);

export default app;
