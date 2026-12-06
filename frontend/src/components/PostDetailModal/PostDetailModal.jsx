import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth.js";
import { copyToClipboard } from "../../utils/clipboard.js";
import { addPostComment } from "../../services/interaction.service.js";

import Avatar from "../Avatar/Avatar.jsx";
import PostComments from "../PostComments/PostComments.jsx";
import PostMenu from "../PostMenu/PostMenu.jsx";
import EditPostModal from "../EditPostModal/EditPostModal.jsx";
import DeletePostModal from "../DeletePostModal/DeletePostModal.jsx";
import Toast from "../Toast/Toast.jsx";

import likeIcon from "../../assets/icons/like.svg";
import likeActiveIcon from "../../assets/icons/like-active.svg";
import commentIcon from "../../assets/icons/comment.svg";
import emojiIcon from "../../assets/icons/emoji.svg";
import moreIcon from "../../assets/icons/more.svg";

import styles from "./PostDetailModal.module.scss";

function PostDetailModal({
  post,
  onClose,
  onPostUpdated,
  onPostDeleted,
  onLike,
  likeBusy = false,
}) {
  const { user } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [activeDialog, setActiveDialog] = useState(null);
  const [now] = useState(() => Date.now());

  const [toastMessage, setToastMessage] = useState("");
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [commentBusy, setCommentBusy] = useState(false);
  const [commentsReady, setCommentsReady] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);

  const commentInputRef = useRef(null);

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

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [
    post,
    onClose,
    showPostMenu,
    showEditModal,
    showDeleteModal,
  ]);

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

  const timestamp = new Date(post.createdAt).getTime();

  const minutes = Math.max(
    0,
    Math.floor((now - timestamp) / 60000)
  );

  const days = Math.floor(minutes / 1440);

  const publicationDate = !Number.isFinite(timestamp)
    ? ""
    : minutes < 1
      ? "now"
      : minutes < 60
        ? `${minutes} m.`
        : minutes < 1440
          ? `${Math.floor(minutes / 60)} h.`
          : days === 1
            ? "1 day"
            : `${days} days`;

  const handleOpenProfile = (profileId) => {
    if (!profileId) return;

    if (location.pathname !== postPath) {
      onClose();
    }

    navigate(`/profile/${profileId}`);
  };

  const handlePublishComment = async (event) => {
    event.preventDefault();

    if (
      !commentsReady ||
      commentBusy ||
      !commentText.trim()
    ) {
      return;
    }

    setCommentBusy(true);
    setCommentError("");

    try {
      const result = await addPostComment(
        post._id,
        commentText.trim()
      );

      if (result.comment) {
        setComments((previous) => [
          ...previous,
          result.comment,
        ]);
      }

      onPostUpdated?.({
        _id: post._id,
        commentsCount: result.post.commentsCount,
      });

      setCommentText("");
      setShowEmoji(false);
    } catch (error) {
      setCommentError(
        error.response?.data?.message ||
          "Unable to publish comment."
      );
    } finally {
      setCommentBusy(false);
    }
  };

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
    const postUrl = new URL(
      postPath,
      window.location.origin
    ).href;

    try {
      await copyToClipboard(postUrl);

      setActiveDialog(null);

      setToastMessage("Link copied to clipboard.");
    } catch {
      setActiveDialog(null);

      setToastMessage(
        "Unable to copy link. Please try again."
      );
    }
  };

  return (
    <>
      <div
        className={styles.overlay}
        onClick={onClose}
      >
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
              <button
                type="button"
                className={`${styles.avatarRing} ${styles.profileButton}`}
                onClick={() => handleOpenProfile(authorId)}
                disabled={!authorId}
                aria-label={`Open ${username}'s profile`}
              >
                <Avatar
                  src={author?.avatar}
                  alt=""
                  size={28}
                />
              </button>

              <button
                type="button"
                className={`${styles.username} ${styles.profileButton}`}
                onClick={() => handleOpenProfile(authorId)}
                disabled={!authorId}
              >
                {username}
              </button>

              <button
                type="button"
                className={styles.menuButton}
                aria-label="Publication options"
                onClick={() => setActiveDialog("menu")}
              >
                <img
                  src={moreIcon}
                  alt=""
                  width={20.34}
                  height={20.34}
                />
              </button>
            </header>

            <div className={styles.content}>
              {post.description && (
                <div className={styles.description}>
                  <button
                    type="button"
                    className={`${styles.avatarRing} ${styles.profileButton}`}
                    onClick={() =>
                      handleOpenProfile(authorId)
                    }
                    disabled={!authorId}
                    aria-label={`Open ${username}'s profile`}
                  >
                    <Avatar
                      src={author?.avatar}
                      alt=""
                      size={28}
                    />
                  </button>

                  <div className={styles.descriptionBody}>
                    <p>
                      <button
                        type="button"
                        className={`${styles.username} ${styles.profileButton}`}
                        onClick={() =>
                          handleOpenProfile(authorId)
                        }
                        disabled={!authorId}
                      >
                        {username}
                      </button>

                      {" "}
                      {post.description}
                    </p>

                    <time
                      className={styles.date}
                      dateTime={post.createdAt}
                    >
                      {publicationDate}
                    </time>
                  </div>
                </div>
              )}

              <PostComments
                postId={post._id}
                currentUserId={currentUserId}
                comments={comments}
                setComments={setComments}
                onPostUpdated={onPostUpdated}
                actionBusy={commentBusy}
                setActionBusy={setCommentBusy}
                onReady={setCommentsReady}
                onOpenProfile={handleOpenProfile}
              />
            </div>

            <div className={styles.bottom}>
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label={
                    isLiked
                      ? "Unlike publication"
                      : "Like publication"
                  }
                  aria-pressed={isLiked}
                  onClick={() => onLike?.(post)}
                  disabled={!onLike || likeBusy}
                >
                  <img
                    src={
                      isLiked
                        ? likeActiveIcon
                        : likeIcon
                    }
                    alt=""
                  />
                </button>

                <button
                  type="button"
                  className={styles.iconButton}
                  aria-label="Comments"
                  onClick={() =>
                    commentInputRef.current?.focus()
                  }
                  disabled={!commentsReady}
                >
                  <img src={commentIcon} alt="" />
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

            {commentError && (
              <p
                role="alert"
                className={styles.commentError}
              >
                {commentError}
              </p>
            )}

            {showEmoji && (
              <div className={styles.emojiPicker}>
                {[
                  "😀",
                  "❤️",
                  "😍",
                  "🔥",
                  "👏",
                  "👍",
                  "😂",
                  "😊",
                ].map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      setCommentText((text) =>
                        (text + emoji).slice(0, 1000)
                      );

                      setShowEmoji(false);

                      commentInputRef.current?.focus();
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            <form
              className={styles.commentForm}
              onSubmit={handlePublishComment}
            >
              <button
                type="button"
                className={styles.iconButton}
                aria-label="Add emoji"
                aria-expanded={showEmoji}
                disabled={!commentsReady || commentBusy}
                onClick={() =>
                  setShowEmoji((value) => !value)
                }
              >
                <img src={emojiIcon} alt="" />
              </button>

              <input
                type="text"
                className={styles.commentInput}
                placeholder="Add comment"
                aria-label="Comment"
                ref={commentInputRef}
                value={commentText}
                maxLength={1000}
                onChange={(event) =>
                  setCommentText(event.target.value)
                }
                disabled={!commentsReady || commentBusy}
              />

              <button
                type="submit"
                className={styles.publishButton}
                disabled={
                  !commentsReady ||
                  commentBusy ||
                  !commentText.trim()
                }
              >
                {commentBusy ? "Wait..." : "Send"}
              </button>
            </form>
          </div>
        </section>
      </div>

      {showPostMenu && (
        <PostMenu
          isOwnPost={isOwnPost}
          onClose={() => setActiveDialog(null)}
          onEdit={
            isOwnPost && onPostUpdated
              ? handleEdit
              : undefined
          }
          onDelete={
            isOwnPost && onPostDeleted
              ? handleDelete
              : undefined
          }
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

      <Toast
        message={toastMessage}
        onClose={closeToast}
      />
    </>
  );
}

export default PostDetailModal;