import { useState } from "react";
import Avatar from "../Avatar/Avatar.jsx";

import likeIcon from "../../assets/icons/like.svg";
import likeActiveIcon from "../../assets/icons/like-active.svg";
import commentIcon from "../../assets/icons/comment.svg";

import styles from "./PostCard.module.scss";

function formatPostTime(createdAt) {
  const timestamp = new Date(createdAt).getTime();

  if (!Number.isFinite(timestamp)) return "";

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - timestamp) / 1000)
  );

  if (seconds < 60) return "now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} d`;

  return `${Math.floor(seconds / 604800)} w`;
}

function PostCard({
  post,
  currentUserId,
  onOpen,
  onLike,
  likeBusy = false,
  onFollow,
  onOpenProfile,
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  const author = post.author;
  const authorId = author?._id || author?.id;
  const username = author?.username || "Unknown user";

  const isOwnPost =
    Boolean(authorId && currentUserId) &&
    String(authorId) === String(currentUserId);

  const description = post.description || "";
  const isLongDescription = description.length > 100;

  const visibleDescription =
    isLongDescription && !isExpanded
      ? `${description.slice(0, 100)}...`
      : description;

  const likesCount = post.likesCount ?? 0;
  const commentsCount = post.commentsCount ?? 0;
  const isLiked = Boolean(post.isLiked);
  const isFollowing = Boolean(post.isFollowing);

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <button
          type="button"
          className={styles.avatarButton}
          onClick={() => onOpenProfile?.(authorId)}
          disabled={!onOpenProfile}
          aria-label={`Open ${username}'s profile`}
        >
          <span className={styles.avatarRing}>
            <Avatar
              src={author?.avatar}
              alt={`${username}'s avatar`}
              size={28}
            />
          </span>
        </button>

        <div className={styles.authorInfo}>
          <button
            type="button"
            className={styles.username}
            onClick={() => onOpenProfile?.(authorId)}
            disabled={!onOpenProfile}
          >
            {username}
          </button>

          <span className={styles.separator}>•</span>

          <time
            className={styles.time}
            dateTime={post.createdAt}
          >
            {formatPostTime(post.createdAt)}
          </time>

          {!isOwnPost && (
            <>
              <span className={styles.separator}>•</span>

              <button
                type="button"
                className={styles.followButton}
                onClick={() => onFollow?.(authorId)}
                disabled={!onFollow}
              >
                {isFollowing ? "following" : "follow"}
              </button>
            </>
          )}
        </div>
      </header>

      <button
        type="button"
        className={styles.imageButton}
        onClick={() => onOpen?.(post)}
        disabled={!onOpen}
        aria-label="Open publication"
      >
        <img
          className={styles.image}
          src={post.image}
          alt={`Publication by ${username}`}
          loading="lazy"
        />
      </button>

      <div className={styles.content}>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => onLike?.(post)}
            disabled={!onLike || likeBusy}
            aria-label={isLiked ? "Unlike" : "Like"}
            aria-pressed={isLiked}
          >
            <img
              src={isLiked ? likeActiveIcon : likeIcon}
              alt=""
            />
          </button>

          <button
            type="button"
            className={styles.iconButton}
            onClick={() => onOpen?.(post)}
            disabled={!onOpen}
            aria-label="View comments"
          >
            <img src={commentIcon} alt="" />
          </button>
        </div>

        <p className={styles.likes}>
          {likesCount.toLocaleString("en-US")}{" "}
          {likesCount === 1 ? "like" : "likes"}
        </p>

        {description && (
          <p className={styles.description}>
            <span className={styles.descriptionAuthor}>
              {username}
            </span>

            {" "}
            {visibleDescription}

            {isLongDescription && (
              <button
                type="button"
                className={styles.moreButton}
                onClick={() => setIsExpanded(!isExpanded)}
              >
                {isExpanded ? " less" : " more"}
              </button>
            )}
          </p>
        )}

        <button
          type="button"
          className={styles.commentsButton}
          onClick={() => onOpen?.(post)}
          disabled={!onOpen}
        >
          {commentsCount > 0
            ? `View all comments (${commentsCount})`
            : "View comments"}
        </button>
      </div>
    </article>
  );
}

export default PostCard;
