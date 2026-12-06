import mongoose from "mongoose";
import Like from "../models/Like.js";
import CommentLike from "../models/CommentLike.js";
import Notification from "../models/Notification.js";
import { addNotification, removeNotification } from "./notification.service.js";
import Comment from "../models/Comment.js";
import Post from "../models/Post.js";
import User from "../models/User.js";
import { getImageUrl } from "./s3.service.js";

interface CommentAuthor {
  _id: mongoose.Types.ObjectId;
  username: string;
  fullName: string;
  avatar: string;
}

export interface PostStats {
  likesCount: number;
  commentsCount: number;
  isLiked: boolean;
}

const validateId = (id: string) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new Error("Invalid ID");
  }
};

async function ensurePost(postId: string) {
  validateId(postId);
  if (!(await Post.exists({ _id: postId }))) {
    throw new Error("Post not found");
  }
}

async function ensureUser(userId: string) {
  validateId(userId);
  if (!(await User.exists({ _id: userId }))) {
    throw new Error("User not found");
  }
}

// Получаем счётчики сразу для всех постов, без запросов для каждого поста.
export async function getPostStats(postIds: string[], userId: string) {
  const stats = new Map<string, PostStats>(
    postIds.map((id) => [id, { likesCount: 0, commentsCount: 0, isLiked: false }]),
  );

  if (!postIds.length) return stats;

  const ids = postIds.map((id) => new mongoose.Types.ObjectId(id));

  const [likes, comments, myLikes] = await Promise.all([
    Like.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      { $match: { post: { $in: ids } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]),
    Comment.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      { $match: { post: { $in: ids } } },
      { $group: { _id: "$post", count: { $sum: 1 } } },
    ]),
    Like.find({ post: { $in: ids }, user: userId }).select("post").lean(),
  ]);

  for (const item of likes) {
    const entry = stats.get(String(item._id));
    if (entry) entry.likesCount = item.count;
  }
  for (const item of comments) {
    const entry = stats.get(String(item._id));
    if (entry) entry.commentsCount = item.count;
  }
  for (const item of myLikes) {
    const entry = stats.get(String(item.post));
    if (entry) entry.isLiked = true;
  }
  return stats;
}

export async function setPostLike(postId: string, userId: string, liked: boolean) {
  await Promise.all([ensurePost(postId), ensureUser(userId)]);

  if (liked) {
    // Индекс защищает от повторных лайков даже при одновременных запросах.
    await Like.init();
    try {
      await Like.updateOne(
        { post: postId, user: userId },
        { $setOnInsert: { post: postId, user: userId } },
        { upsert: true },
      );
    } catch (error) {
      if (!(typeof error === "object" && error !== null &&
        "code" in error && error.code === 11000)) {
        throw error;
      }
    }
  } else {
    await Like.deleteOne({ post: postId, user: userId });
  }

  // Если публикацию удалили во время запроса, не оставляем новый лайк.
  if (!(await Post.exists({ _id: postId }))) {
    await Like.deleteMany({ post: postId });
    throw new Error("Post not found");
  }

  const post = await Post.findById(postId).select("author").lean();
  const key = `like:${postId}:${userId}`;
  if (liked && post && await Like.exists({ post: postId, user: userId })) {
    await addNotification({ key, recipient: String(post.author), actor: userId, type: "like", post: postId });
    if (!(await Like.exists({ post: postId, user: userId }))) await removeNotification(key);
  } else {
    await removeNotification(key);
  }

  const stats = await getPostStats([postId], userId);
  return { _id: postId, ...stats.get(postId) };
}

export async function listPostLikes(postId: string) {
  await ensurePost(postId);
  const likes = await Like.find({ post: postId })
    .sort({ createdAt: -1 })
    .populate<{ user: CommentAuthor | null }>("user", "username fullName avatar")
    .lean();
  return Promise.all(likes.map(async (like) => ({
    ...like,
    user: like.user ? { ...like.user, avatar: await getImageUrl(like.user.avatar) } : null,
  })));
}

async function getCommentStats(ids: mongoose.Types.ObjectId[], userId: string) {
  const stats = new Map(ids.map((id) => [String(id), { likesCount: 0, isLiked: false }]));
  if (!ids.length) return stats;
  const [counts, mine] = await Promise.all([
    CommentLike.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
      { $match: { comment: { $in: ids } } },
      { $group: { _id: "$comment", count: { $sum: 1 } } },
    ]),
    CommentLike.find({ comment: { $in: ids }, user: userId }).select("comment").lean(),
  ]);
  for (const count of counts) {
    const entry = stats.get(String(count._id));
    if (entry) entry.likesCount = count.count;
  }
  for (const like of mine) {
    const entry = stats.get(String(like.comment));
    if (entry) entry.isLiked = true;
  }
  return stats;
}

export async function setCommentLike(postId: string, commentId: string, userId: string, liked: boolean) {
  validateId(commentId);
  await Promise.all([ensurePost(postId), ensureUser(userId)]);
  const comment = await Comment.findOne({ _id: commentId, post: postId }).select("author").lean();
  if (!comment) throw new Error("Comment not found");
  const filter = { post: postId, comment: commentId, user: userId };
  if (liked) {
    await CommentLike.init();
    try {
      await CommentLike.updateOne(filter, { $setOnInsert: filter }, { upsert: true });
    } catch (error) {
      if (!(typeof error === "object" && error !== null && "code" in error && error.code === 11000)) throw error;
    }
  } else {
    await CommentLike.deleteOne(filter);
  }

  const key = `commentLike:${commentId}:${userId}`;
  if (!(await Comment.exists({ _id: commentId, post: postId })) || !(await Post.exists({ _id: postId }))) {
    await CommentLike.deleteMany({ post: postId, comment: commentId });
    await Notification.deleteMany({ comment: commentId });
    throw new Error("Comment not found");
  }
  if (liked && await CommentLike.exists(filter)) {
    await addNotification({ key, recipient: String(comment.author), actor: userId, type: "commentLike", post: postId, comment: commentId });
    if (!(await CommentLike.exists(filter))) await removeNotification(key);
  } else {
    await removeNotification(key);
  }

  const stats = await getCommentStats([new mongoose.Types.ObjectId(commentId)], userId);
  return { _id: commentId, ...stats.get(commentId) };
}

export async function listPostComments(postId: string, userId: string) {
  await ensurePost(postId);
  const comments = await Comment.find({ post: postId })
    .sort({ createdAt: 1, _id: 1 })
    .populate<{ author: CommentAuthor | null }>("author", "username fullName avatar")
    .lean();

  const stats = await getCommentStats(comments.map((comment) => comment._id), userId);
  return Promise.all(comments.map(async (comment) => ({
    ...comment,
    ...stats.get(String(comment._id)),
    author: comment.author
      ? { ...comment.author, avatar: await getImageUrl(comment.author.avatar) }
      : null,
  })));
}

export async function addPostComment(postId: string, userId: string, text: unknown) {
  if (typeof text !== "string" || !text.trim() || text.trim().length > 1000) {
    throw new Error("Comment must contain 1–1000 characters.");
  }
  await Promise.all([ensurePost(postId), ensureUser(userId)]);

  const comment = await Comment.create({ post: postId, author: userId, text: text.trim() });
  if (!(await Post.exists({ _id: postId }))) {
    await Comment.deleteMany({ post: postId });
    throw new Error("Post not found");
  }

  const post = await Post.findById(postId).select("author").lean();
  if (post) {
    await addNotification({ key: `comment:${comment._id}`, recipient: String(post.author), actor: userId, type: "comment", post: postId, comment: String(comment._id) });
    if (!(await Comment.exists({ _id: comment._id }))) await Notification.deleteMany({ comment: comment._id });
  }

  const populated = await Comment.findById(comment._id)
    .populate<{ author: CommentAuthor | null }>("author", "username fullName avatar")
    .lean();
  const stats = await getPostStats([postId], userId);

  return {
    comment: populated ? {
      ...populated,
      likesCount: 0,
      isLiked: false,
      author: populated.author ? {
        ...populated.author,
        avatar: await getImageUrl(populated.author.avatar),
      } : null,
    } : null,
    post: { _id: postId, ...stats.get(postId) },
  };
}

export async function removePostComment(postId: string, commentId: string, userId: string) {
  validateId(commentId);
  await Promise.all([ensurePost(postId), ensureUser(userId)]);
  const comment = await Comment.findOne({ _id: commentId, post: postId });
  if (!comment) throw new Error("Comment not found");
  if (String(comment.author) !== userId) throw new Error("Forbidden");
  await Comment.deleteOne({ _id: commentId, post: postId, author: userId });
  await Promise.all([
    CommentLike.deleteMany({ post: postId, comment: commentId }),
    Notification.deleteMany({ post: postId, comment: commentId }),
  ]);
  const stats = await getPostStats([postId], userId);
  return { _id: postId, ...stats.get(postId) };
}
