import { Router } from "express";
import * as controller from "../controllers/me.controller.js";
import * as roadmap from "../controllers/roadmap.controller.js";
import * as profile from "../controllers/profile.controller.js";
import * as dashboard from "../controllers/dashboard.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth);

router.get("/profile", profile.getProfile);
router.patch("/profile", profile.updateProfile);
router.put("/password", profile.changePassword);
router.delete("/account", profile.deleteAccount);

router.get("/skills", controller.listSkills);
router.post("/skills", controller.addSkill);
router.patch("/skills/:skillId", controller.updateSkill);
router.delete("/skills/:skillId", controller.deleteSkill);

router.get("/career", controller.getCareer);
router.put("/career", controller.setCareer);

router.get("/analysis", controller.analysis);

router.get("/dashboard", dashboard.dashboard);
router.get("/progress", dashboard.progress);
router.post("/progress", dashboard.logProgress);

router.get("/roadmap", roadmap.getRoadmap);
router.patch("/roadmap/items/:itemId", roadmap.updateItem);

router.get("/projects", roadmap.listProjects);
router.get("/projects/recommendations", roadmap.recommendations);
router.put("/projects/:projectId", roadmap.setProjectStatus);

export default router;
