import { Router } from "express";

import {
  getProfile,
  getConnectionList,
  search,
  updateProfile,
  uploadAvatar,
  removeAvatar,
} from "../controllers/user.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { uploadSingleImage } from "../middleware/upload.middleware.js";

import { follow, unfollow } from "../controllers/follow.controller.js";

const router = Router();

router.patch("/me", authenticate, updateProfile);

router.post(
  "/me/avatar",
  authenticate,
  uploadSingleImage,
  uploadAvatar,
);

router.delete(
  "/me/avatar",
  authenticate,
  removeAvatar,
);

router.get("/search", authenticate, search);

router.put("/:id/follow", authenticate, follow);
router.delete("/:id/follow", authenticate, unfollow);

router.get("/:id/followers", authenticate, getConnectionList("followers"));
router.get("/:id/following", authenticate, getConnectionList("following"));
router.get("/:id", authenticate, getProfile);

export default router;