import type { Response } from "express";

import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  createPost,
  getFeedPosts,
  getUserPosts,
  getPostById,
  updatePost,
  deletePost,
} from "../services/post.service.js";

// Общая обработка ошибок
const handlePostError = (
  error: unknown,
  res: Response
): void => {
  if (error instanceof Error) {
    switch (error.message) {
      case "Invalid ID":
        res.status(400).json({
          message: "Invalid ID.",
        });
        return;

      case "User not found":
      case "Post not found":
        res.status(404).json({
          message: error.message,
        });
        return;

      case "Forbidden":
        res.status(403).json({
          message: "You can only modify your own posts.",
        });
        return;
    }

    if (error.name === "ValidationError") {
      res.status(400).json({
        message: error.message,
      });
      return;
    }
  }

  console.error("Post controller error:", error);

  res.status(500).json({
    message: "Internal server error.",
  });
};

// Создание публикации
export const create = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({
        message: "Unauthorized.",
      });
      return;
    }

    if (!req.file) {
      res.status(400).json({
        message: "An image is required.",
      });
      return;
    }

    const description = req.body?.description ?? "";

    if (typeof description !== "string") {
      res.status(400).json({
        message: "Description must be a string.",
      });
      return;
    }

    if (description.trim().length > 2200) {
      res.status(400).json({
        message: "Description must not exceed 2200 characters.",
      });
      return;
    }

    const post = await createPost(
      req.userId,
      req.file,
      description
    );

    res.status(201).json(post);
  } catch (error) {
    handlePostError(error, res);
  }
};

// Получение главной ленты
export const getFeed = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({ message: "Unauthorized." });
      return;
    }
    const posts = await getFeedPosts(req.userId);

    res.status(200).json(posts);
  } catch (error) {
    handlePostError(error, res);
  }
};

// Получение публикаций пользователя
export const getByUser = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.params.userId;

    if (typeof userId !== "string") {
      res.status(400).json({
        message: "Invalid user ID.",
      });
      return;
    }

    if (!req.userId) {
      res.status(401).json({ message: "Unauthorized." });
      return;
    }
    const posts = await getUserPosts(userId, req.userId);

    res.status(200).json(posts);
  } catch (error) {
    handlePostError(error, res);
  }
};

// Получение отдельной публикации
export const getById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const postId = req.params.id;

    if (typeof postId !== "string") {
      res.status(400).json({
        message: "Invalid post ID.",
      });
      return;
    }

    if (!req.userId) {
      res.status(401).json({ message: "Unauthorized." });
      return;
    }
    const post = await getPostById(postId, req.userId);

    res.status(200).json(post);
  } catch (error) {
    handlePostError(error, res);
  }
};

// Редактирование публикации
export const update = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({
        message: "Unauthorized.",
      });
      return;
    }

    const postId = req.params.id;

    if (typeof postId !== "string") {
      res.status(400).json({
        message: "Invalid post ID.",
      });
      return;
    }

    const description = req.body?.description;

    if (typeof description !== "string") {
      res.status(400).json({
        message: "Description must be a string.",
      });
      return;
    }

    if (description.trim().length > 2200) {
      res.status(400).json({
        message: "Description must not exceed 2200 characters.",
      });
      return;
    }

    const post = await updatePost(
      postId,
      req.userId,
      { description }
    );

    res.status(200).json(post);
  } catch (error) {
    handlePostError(error, res);
  }
};

// Удаление публикации
export const remove = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({
        message: "Unauthorized.",
      });
      return;
    }

    const postId = req.params.id;

    if (typeof postId !== "string") {
      res.status(400).json({
        message: "Invalid post ID.",
      });
      return;
    }

    const result = await deletePost(
      postId,
      req.userId
    );

    res.status(200).json(result);
  } catch (error) {
    handlePostError(error, res);
  }
};
