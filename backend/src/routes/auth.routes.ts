
import { Router } from "express";
import { register, login, getMe } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

import { forgotPassword, resetPassword } from "../controllers/password.controller.js";
import { rateLimit } from "express-rate-limit";

const router = Router();
const resetLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts. Try again in 15 minutes." },
});

router.post("/forgot-password", resetLimit, forgotPassword);
router.post("/reset-password", resetLimit, resetPassword);

router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, getMe);

export default router;