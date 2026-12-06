import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";

import Avatar from "../Avatar/Avatar.jsx";

import likeIcon from "../../assets/icons/like.svg";
import likeActiveIcon from "../../assets/icons/like-active.svg";

import {
  deletePostComment,
  getPostComments,
  setCommentLike,
} from "../../services/interaction.service.js";

import styles from "./PostComments.module.scss";

function formatCommentTime(date) {
  const minutes = Math.max(
    0,
    Math.floor(
      (Date.now() - new Date(date).getTime()) / 60000
    )
  );

  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes} m.`;

  if (minutes < 1440) {
    return `${Math.floor(minutes / 60)} h.`;
  }

  return `${Math.floor(minutes / 1440)} d.`;
}

function PostComments({
  postId,
  currentUserId,
  comments,
  setComments,
  onPostUpdated,
  actionBusy,
  setActionBusy,
  onReady,
  onOpenProfile,
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [pendingId, setPendingId] = useState(null);

  const pending = useRef(false);

  async function handleLike(comment) {
    if (pending.current || actionBusy || loading) {
      return;
    }

    pending.current = true;

    setPendingId(comment._id);
    setActionBusy(true);
    setError("");

    try {
      const result = await setCommentLike(
        postId,
        comment._id,
        !comment.isLiked
      );

      setComments((previous) =>
        previous.map((item) =>
          item._id === comment._id
            ? {
                ...item,
                likesCount: result.likesCount,
                isLiked: result.isLiked,
              }
            : item
        )
      );
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to update like."
      );
    } finally {
      pending.current = false;

      setPendingId(null);
      setActionBusy(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    getPostComments(postId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setComments(data);
          onReady(true);
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setError(
            error.response?.data?.message ||
              "Unable to load comments."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [postId, retry, setComments, onReady]);

  async function handleDelete(commentId) {
    if (pending.current || actionBusy || loading) {
      return;
    }

    pending.current = true;

    setActionBusy(true);
    setError("");

    try {
      const result = await deletePostComment(
        postId,
        commentId
      );

      setComments((previous) =>
        previous.filter(
          (comment) => comment._id !== commentId
        )
      );

      onPostUpdated?.({
        _id: postId,
        commentsCount: result.commentsCount,
      });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to delete comment."
      );
    } finally {
      pending.current = false;
      setActionBusy(false);
    }
  }

  return (
    <div className={styles.comments}>
      {loading && (
        <p
          role="status"
          className={styles.status}
        >
          Loading comments...
        </p>
      )}

      {error && (
        <div
          role="alert"
          className={styles.error}
        >
          {error}

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              onReady(false);
              setError("");
              setRetry((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      )}

      {!loading &&
        !error &&
        comments.length === 0 && (
          <p className={styles.status}>
            No comments yet.
          </p>
        )}

      {comments.map((comment) => {
        const author = comment.author;

        const authorId = author?._id || author?.id;

        const username = author?.username || "User";

        const own =
          Boolean(authorId && currentUserId) &&
          String(authorId) === String(currentUserId);

        return (
          <article
            className={styles.comment}
            key={comment._id}
          >
            <button
              type="button"
              className={styles.avatarButton}
              onClick={() =>
                onOpenProfile?.(authorId)
              }
              disabled={!authorId || !onOpenProfile}
              aria-label={`Open ${username}'s profile`}
            >
              <Avatar
                src={author?.avatar}
                alt=""
                size={28}
              />
            </button>

            <div className={styles.body}>
              <p>
                <button
                  type="button"
                  className={styles.username}
                  onClick={() =>
                    onOpenProfile?.(authorId)
                  }
                  disabled={
                    !authorId || !onOpenProfile
                  }
                >
                  {username}
                </button>

                {" "}
                {comment.text}
              </p>

              <div className={styles.meta}>
                <time dateTime={comment.createdAt}>
                  {formatCommentTime(comment.createdAt)}
                </time>

                <span className={styles.likes}>
                  Likes: {comment.likesCount ?? 0}
                </span>

                {own && (
                  <button
                    type="button"
                    className={styles.deleteButton}
                    aria-label="Delete your comment"
                    title="Delete your comment"
                    disabled={actionBusy || loading}
                    onClick={() =>
                      handleDelete(comment._id)
                    }
                  >
                    <Trash2
                      size={14}
                      strokeWidth={1.7}
                    />
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              className={styles.commentLike}
              aria-label={
                comment.isLiked
                  ? "Unlike comment"
                  : "Like comment"
              }
              aria-pressed={Boolean(comment.isLiked)}
              disabled={
                actionBusy ||
                loading ||
                pendingId === comment._id
              }
              onClick={() => handleLike(comment)}
            >
              <img
                src={
                  comment.isLiked
                    ? likeActiveIcon
                    : likeIcon
                }
                alt=""
              />
            </button>
          </article>
        );
      })}
    </div>
  );
}

export default PostComments;