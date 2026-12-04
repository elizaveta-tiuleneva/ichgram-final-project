import { useCallback, useEffect, useState } from "react";

import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth.js";
import { copyToClipboard } from "../../utils/clipboard.js";

import Avatar from "../Avatar/Avatar.jsx";
import PostMenu from "../PostMenu/PostMenu.jsx";
import EditPostModal from "../EditPostModal/EditPostModal.jsx";
import DeletePostModal from "../DeletePostModal/DeletePostModal.jsx";
import Toast from "../Toast/Toast.jsx";

import likeIcon from "../../assets/icons/like.svg";
import likeActiveIcon from "../../assets/icons/like-active.svg";
import commentIcon from "../../assets/icons/comment.svg";
import shareIcon from "../../assets/icons/share.svg";
import saveIcon from "../../assets/icons/save.svg";
import emojiIcon from "../../assets/icons/emoji.svg";
import moreIcon from "../../assets/icons/more.svg";

import styles from "./PostDetailModal.module.scss";

function PostDetailModal({
  post,
  onClose,
  onPostUpdated,
  onPostDeleted,
  onLike,
  onShare,
  onSave,
}) {
  const { user } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [activeDialog, setActiveDialog] = useState(null);

  const [toastMessage, setToastMessage] = useState("");

  const showPostMenu = activeDialog === "menu";
  const showEditModal = activeDialog === "edit";
  const showDeleteModal = activeDialog === "delete";

  const closeToast = useCallback(() => {
    setToastMessage("");
  }, []);

  useEffect(() => {
    if (!post) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key !== "Escape") return;

      if (showEditModal || showDeleteModal) return;

      if (showPostMenu) {
        setActiveDialog(null);
      } else {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [post, onClose, showPostMenu, showEditModal, showDeleteModal]);

  if (!post) return null;

  const author = post.author;
  const username = author?.username || "User";

  const currentUserId = user?._id || user?.id;
  const authorId = author?._id || author?.id;

  const isOwnPost =
    Boolean(currentUserId && authorId) &&
    String(currentUserId) === String(authorId);

  const likesCount = post.likesCount ?? 0;
  const isLiked = post.isLiked ?? false;

  const postPath = `/posts/${post._id}`;

  const publicationDate = new Date(post.createdAt).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const handleEdit = () => {
    if (!isOwnPost) return;

    setActiveDialog("edit");
  };

  const handleDelete = () => {
    if (!isOwnPost) return;

    setActiveDialog("delete");
  };

  const handlePostUpdated = (updatedPost) => {
    onPostUpdated?.({
      ...post,
      ...updatedPost,
    });

    setActiveDialog(null);
  };

  const handlePostDeleted = (postId) => {
    setActiveDialog(null);
    onPostDeleted?.(postId);
    onClose();
  };

  const handleGoToPost = () => {
    setActiveDialog(null);

    if (location.pathname !== postPath) {
      navigate(postPath);
    }
  };

  const handleCopyLink = async () => {
    const postUrl = new URL(postPath, window.location.origin).href;

    try {
      await copyToClipboard(postUrl);

      setActiveDialog(null);

      setToastMessage("Link copied to clipboard.");
    } catch {
      setActiveDialog(null);

      setToastMessage("Unable to copy link. Please try again.");
    }
  };

  return (
    <>
      <div className={styles.overlay} onClick={onClose}>
        <section
          className={styles.modal}
          role="dialog"
          aria-modal="true"
          aria-label="Publication details"
          onClick={(event) => event.stopPropagation()}
        >
          <div className={styles.imageContainer}>
            <img
              className={styles.postImage}
              src={post.image}
              alt={post.description || "Publication"}
            />
          </div>

          <div className={styles.details}>
            <header className={styles.header}>
              <Avatar
                src={author?.avatar}
                alt={`${username}'s avatar`}
                size={32}
              />

              <span className={styles.username}>{username}</span>

              <button
                type="button"
                className={styles.menuButton}
                aria-label="Publication options"
                onClick={() => setActiveDialog("menu")}
              >
                <img src={moreIcon} alt="" width={20.34} height={20.34} />
              </button>
            </header>

            <div className={styles.content}>
              {post.description && (
                <div className={styles.description}>
                  <Avatar
                    src={author?.avatar}
                    alt={`${username}'s avatar`}
                    size={32}
                  />

                  <div className={styles.descriptionBody}>
                    <p>
                      <strong>{username}</strong> {post.description}
                    </p>

                    <time className={styles.date} dateTime={post.createdAt}>
                      {publicationDate}
                    </time>
                  </div>
                </div>
              )}
            </div>

            <div className={styles.bottom}>
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label="Like publication"
                  onClick={() => onLike?.(post)}
                  disabled={!onLike}
                >
                  <img src={isLiked ? likeActiveIcon : likeIcon} alt="" />
                </button>

                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label="Comments"
                  disabled
                >
                  <img src={commentIcon} alt="" />
                </button>

                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label="Share publication"
                  onClick={onShare ? () => onShare(post) : handleCopyLink}
                >
                  <img src={shareIcon} alt="" />
                </button>

                <button
                  type="button"
                  className={`${styles.iconButton} ${styles.saveButton}`}
                  aria-label="Save publication"
                  onClick={() => onSave?.(post)}
                  disabled={!onSave}
                >
                  <img src={saveIcon} alt="" />
                </button>
              </div>

              <p className={styles.likes}>
                {likesCount.toLocaleString("en-US")}{" "}
                {likesCount === 1 ? "like" : "likes"}
              </p>

              <time
                className={styles.publicationDate}
                dateTime={post.createdAt}
              >
                {publicationDate}
              </time>
            </div>

            <form
              className={styles.commentForm}
              onSubmit={(event) => event.preventDefault()}
            >
              <button
                type="button"
                className={styles.iconButton}
                aria-label="Add emoji"
                disabled
              >
                <img src={emojiIcon} alt="" />
              </button>

              <input
                type="text"
                className={styles.commentInput}
                placeholder="Add a comment..."
                aria-label="Comment"
                disabled
              />

              <button type="submit" className={styles.publishButton} disabled>
                Publish
              </button>
            </form>
          </div>
        </section>
      </div>

      {showPostMenu && (
        <PostMenu
          isOwnPost={isOwnPost}
          onClose={() => setActiveDialog(null)}
          onEdit={isOwnPost && onPostUpdated ? handleEdit : undefined}
          onDelete={isOwnPost && onPostDeleted ? handleDelete : undefined}
          onGoToPost={handleGoToPost}
          onCopyLink={handleCopyLink}
        />
      )}

      {showEditModal && isOwnPost && (
        <EditPostModal
          post={post}
          onClose={() => setActiveDialog(null)}
          onUpdated={handlePostUpdated}
        />
      )}

      {showDeleteModal && isOwnPost && (
        <DeletePostModal
          post={post}
          onClose={() => setActiveDialog(null)}
          onDeleted={handlePostDeleted}
        />
      )}

      <Toast message={toastMessage} onClose={closeToast} />
    </>
  );
}

export default PostDetailModal;
