import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware.js";

import {
  listConversations,
  conversation,
} from "../controllers/message.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", listConversations);

router.get("/:userId", conversation);

export default router;