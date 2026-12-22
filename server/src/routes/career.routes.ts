import { Router } from "express";
import * as controller from "../controllers/career.controller.js";

const router = Router();

router.get("/", controller.list);
router.get("/:id", controller.get);
router.get("/:id/skills", controller.skillsOf);

export default router;
