import mongoose from "mongoose";

import Post from "../models/Post.js";
import User from "../models/User.js";
import Like from "../models/Like.js";
import Comment from "../models/Comment.js";
import CommentLike from "../models/CommentLike.js";
import Notification from "../models/Notification.js";
import { getPostStats } from "./interaction.service.js";
import { addNotification } from "./notification.service.js";

import {
  uploadImage,
  getImageUrl,
  deleteImage,
} from "./s3.service.js";

interface UpdatePostData {
  description?: string;
}

interface PopulatedAuthor {
  _id: mongoose.Types.ObjectId;
  username: string;
  fullName: string;
  avatar: string;
}

const validateId = (id: string): void => {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error("Invalid ID");
  }
};

const removeImageSafely = async (
  imageKey: string
): Promise<void> => {
  try {
    await deleteImage(imageKey);
  } catch (error) {
    console.error("S3 image cleanup error:", error);
  }
};

const getFollowing = async (viewerId: string) => {
  const viewer = await User.findById(viewerId).select("following").lean();
  return new Set((viewer?.following || []).map(String));
};

const formatPost = async (postId: string, viewerId: string) => {
  const post = await Post.findById(postId)
    .populate<{ author: PopulatedAuthor | null }>(
      "author",
      "username fullName avatar"
    )
    .lean();

  if (!post) {
    throw new Error("Post not found");
  }

  const stats = await getPostStats([String(post._id)], viewerId);

  return {
    ...post,
    ...stats.get(String(post._id)),
    isFollowing: (await getFollowing(viewerId)).has(String(post.author?._id)),
    image: await getImageUrl(post.image),
    author: post.author
      ? {
          ...post.author,
          avatar: await getImageUrl(post.author.avatar),
        }
      : null,
  };
};

// Создание публикации
export const createPost = async (
  userId: string,
  file: Express.Multer.File,
  description: string = ""
) => {
  validateId(userId);

  const userExists = await User.exists({ _id: userId });

  if (!userExists) {
    throw new Error("User not found");
  }

  const imageKey = await uploadImage(file, "posts");

  const post = await Post.create({
    author: userId,
    image: imageKey,
    description: description.trim(),
  }).catch(async (error) => {
    await removeImageSafely(imageKey);
    throw error;
  });

  const postId = String(post._id);

  // Уведомляем только пользователей, которые подписаны на автора.
  // Уникальный ключ предотвращает повторное уведомление об одном посте.
  try {
    const followers = await User.find({
      following: post.author,
      _id: { $ne: post.author },
    }).select("_id").lean();

    await Promise.all(
      followers.map((follower) => {
        const recipientId = String(follower._id);
        return addNotification({
          key: `newPost:${postId}:${recipientId}`,
          actor: String(post.author),
          recipient: recipientId,
          type: "newPost",
          post: postId,
        });
      })
    );
  } catch (error) {
    // Публикация уже сохранена. Ошибка уведомлений не должна
    // превращать успешное создание поста в ошибку для пользователя.
    console.error("New post notification error:", error);
  }

  return formatPost(postId, userId);
};

// Получение всех публикаций для главной ленты
export const getFeedPosts = async (viewerId: string) => {
  const posts = await Post.find()
    .sort({ createdAt: -1 })
    .populate<{ author: PopulatedAuthor | null }>(
      "author",
      "username fullName avatar"
    )
    .lean();

  const stats = await getPostStats(posts.map((post) => String(post._id)), viewerId);

  const following = await getFollowing(viewerId);
  return Promise.all(
    posts.map(async (post) => ({
      ...post,
      ...stats.get(String(post._id)),
      isFollowing: following.has(String(post.author?._id)),
      image: await getImageUrl(post.image),
      author: post.author
        ? {
            ...post.author,
            avatar: await getImageUrl(post.author.avatar),
          }
        : null,
    }))
  );
};

// Получение публикаций конкретного пользователя
export const getUserPosts = async (userId: string, viewerId: string) => {
  validateId(userId);

  const userExists = await User.exists({ _id: userId });

  if (!userExists) {
    throw new Error("User not found");
  }

  const posts = await Post.find({ author: userId })
    .sort({ createdAt: -1 })
    .populate<{ author: PopulatedAuthor | null }>(
      "author",
      "username fullName avatar"
    )
    .lean();

  const stats = await getPostStats(posts.map((post) => String(post._id)), viewerId);

  const following = await getFollowing(viewerId);
  return Promise.all(
    posts.map(async (post) => ({
      ...post,
      ...stats.get(String(post._id)),
      isFollowing: following.has(String(post.author?._id)),
      image: await getImageUrl(post.image),
      author: post.author
        ? {
            ...post.author,
            avatar: await getImageUrl(post.author.avatar),
          }
        : null,
    }))
  );
};

// Получение одной публикации
export const getPostById = async (postId: string, viewerId: string) => {
  validateId(postId);

  return formatPost(postId, viewerId);
};

// Редактирование публикации
export const updatePost = async (
  postId: string,
  userId: string,
  data: UpdatePostData
) => {
  validateId(postId);
  validateId(userId);

  const post = await Post.findById(postId);

  if (!post) {
    throw new Error("Post not found");
  }

  if (String(post.author) !== userId) {
    throw new Error("Forbidden");
  }

  if (data.description !== undefined) {
    post.description = data.description.trim();
  }

  await post.save();

  return formatPost(postId, userId);
};

// Удаление публикации
export const deletePost = async (
  postId: string,
  userId: string
) => {
  validateId(postId);
  validateId(userId);

  const post = await Post.findById(postId);

  if (!post) {
    throw new Error("Post not found");
  }

  if (String(post.author) !== userId) {
    throw new Error("Forbidden");
  }

  await post.deleteOne();
  await Promise.all([
    Like.deleteMany({ post: postId }),
    Comment.deleteMany({ post: postId }),
    CommentLike.deleteMany({ post: postId }),
    Notification.deleteMany({ post: postId }),
    removeImageSafely(post.image),
  ]);

  return {
    message: "Post deleted successfully.",
  };
};