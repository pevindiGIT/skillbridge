import { Router } from "express";
import * as controller from "../controllers/career.controller.js";

const router = Router();

router.get("/", controller.listSkills);

export default router;
