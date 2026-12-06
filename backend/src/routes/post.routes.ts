import { Router } from "express";

import {
  create,
  getFeed,
  getByUser,
  getById,
  update,
  remove,
} from "../controllers/post.controller.js";

import {
  authenticate,
} from "../middleware/auth.middleware.js";

import {
  uploadSingleImage,
} from "../middleware/upload.middleware.js";

import {
  likePost, unlikePost, getLikes, getComments, createComment, deleteComment, likeComment, unlikeComment,
} from "../controllers/interaction.controller.js";

const router = Router();

router.post("/:id/like", authenticate, likePost);
router.delete("/:id/like", authenticate, unlikePost);
router.get("/:id/likes", authenticate, getLikes);
router.get("/:id/comments", authenticate, getComments);
router.post("/:id/comments", authenticate, createComment);
router.delete("/:id/comments/:commentId", authenticate, deleteComment);
router.post("/:id/comments/:commentId/like", authenticate, likeComment);
router.delete("/:id/comments/:commentId/like", authenticate, unlikeComment);

// Создание публикации
router.post(
  "/",
  authenticate,
  uploadSingleImage,
  create
);

// Получение главной ленты
router.get(
  "/",
  authenticate,
  getFeed
);

// Получение публикаций пользователя
router.get(
  "/user/:userId",
  authenticate,
  getByUser
);

// Получение отдельной публикации
router.get(
  "/:id",
  authenticate,
  getById
);

// Редактирование публикации
router.patch(
  "/:id",
  authenticate,
  update
);

// Удаление публикации
router.delete(
  "/:id",
  authenticate,
  remove
);

export default router;
