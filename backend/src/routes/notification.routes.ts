import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { getMine } from "../controllers/notification.controller.js";

const router = Router();
router.get("/", authenticate, getMine);
export default router;
