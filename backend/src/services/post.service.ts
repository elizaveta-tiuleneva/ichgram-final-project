import mongoose from "mongoose";

import Post from "../models/Post.js";
import User from "../models/User.js";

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

const formatPost = async (postId: string) => {
  const post = await Post.findById(postId)
    .populate<{ author: PopulatedAuthor | null }>(
      "author",
      "username fullName avatar"
    )
    .lean();

  if (!post) {
    throw new Error("Post not found");
  }

  return {
    ...post,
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

  return formatPost(String(post._id));
};

// Получение всех публикаций для главной ленты
export const getFeedPosts = async () => {
  const posts = await Post.find()
    .sort({ createdAt: -1 })
    .populate<{ author: PopulatedAuthor | null }>(
      "author",
      "username fullName avatar"
    )
    .lean();

  return Promise.all(
    posts.map(async (post) => ({
      ...post,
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
export const getUserPosts = async (userId: string) => {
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

  return Promise.all(
    posts.map(async (post) => ({
      ...post,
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
export const getPostById = async (postId: string) => {
  validateId(postId);

  return formatPost(postId);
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

  return formatPost(postId);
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

  await removeImageSafely(post.image);

  return {
    message: "Post deleted successfully.",
  };
};