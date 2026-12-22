import { Router } from "express";
import * as controller from "../controllers/me.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);

router.get("/skills", controller.listSkills);
router.post("/skills", controller.addSkill);
router.patch("/skills/:skillId", controller.updateSkill);
router.delete("/skills/:skillId", controller.deleteSkill);

router.get("/career", controller.getCareer);
router.put("/career", controller.setCareer);

router.get("/analysis", controller.analysis);

export default router;
