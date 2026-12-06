import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import {
  setPostLike,
  setCommentLike,
  listPostLikes,
  listPostComments,
  addPostComment,
  removePostComment,
} from "../services/interaction.service.js";

type Action = (postId: string, userId: string, req: AuthRequest) => Promise<unknown>;

function handler(action: Action, status = 200) {
  return async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      if (!req.userId) {
        res.status(401).json({ message: "Unauthorized." });
        return;
      }
      const postId = req.params.id;
      if (typeof postId !== "string") {
        res.status(400).json({ message: "Invalid ID" });
        return;
      }
      const result = await action(postId.toLowerCase(), req.userId, req);
      res.status(status).json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message === "Invalid ID" ||
          message === "Comment must contain 1–1000 characters." ||
          (error instanceof Error && error.name === "ValidationError")) {
        res.status(400).json({ message });
      } else if (["Post not found", "User not found", "Comment not found"].includes(message)) {
        res.status(404).json({ message });
      } else if (message === "Forbidden") {
        res.status(403).json({ message: "You can only delete your own comments." });
      } else {
        console.error("Interaction error:", error);
        res.status(500).json({ message: "Internal server error." });
      }
    }
  };
}

export const likePost = handler((postId, userId) => setPostLike(postId, userId, true));
export const unlikePost = handler((postId, userId) => setPostLike(postId, userId, false));
export const getLikes = handler((postId) => listPostLikes(postId));
export const getComments = handler((postId, userId) => listPostComments(postId, userId));
function commentLikeHandler(liked: boolean) {
  return handler((postId, userId, req) => {
    const commentId = req.params.commentId;
    if (typeof commentId !== "string") throw new Error("Invalid ID");
    return setCommentLike(postId, commentId.toLowerCase(), userId, liked);
  });
}
export const likeComment = commentLikeHandler(true);
export const unlikeComment = commentLikeHandler(false);
export const createComment = handler(
  (postId, userId, req) => addPostComment(postId, userId, req.body?.text),
  201,
);
export const deleteComment = handler((postId, userId, req) => {
  const commentId = req.params.commentId;
  if (typeof commentId !== "string") throw new Error("Invalid ID");
  return removePostComment(postId, commentId, userId);
});
