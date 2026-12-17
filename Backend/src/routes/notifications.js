import { Router } from "express";
import { getNotificationsUtilisateur } from "../controllers/notifications.controller.js";
import { verifierToken } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", verifierToken, getNotificationsUtilisateur);

export default router;
