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

const router = Router();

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