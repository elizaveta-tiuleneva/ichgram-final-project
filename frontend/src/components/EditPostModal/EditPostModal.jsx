import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import Avatar from "../Avatar/Avatar.jsx";
import { updatePost } from "../../services/post.service.js";

import styles from "./EditPostModal.module.scss";

function EditPostModal({ post, onClose, onUpdated }) {
  const [description, setDescription] = useState(
    post.description || ""
  );

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const author = post.author;
  const username = author?.username || "User";

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isSaving) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [isSaving, onClose]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSaving) return;

    setIsSaving(true);
    setError("");

    try {
      await updatePost(
        post._id,
        description.trim()
      );

      onUpdated({
        ...post,
        description: description.trim(),
      });

      onClose();
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to update publication. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return createPortal(
    <div
      className={styles.overlay}
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <form
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-label="Edit publication"
        onClick={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <header className={styles.header}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onClose}
            disabled={isSaving}
          >
            Cancel
          </button>

          <h2>Edit info</h2>

          <button
            type="submit"
            className={styles.doneButton}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "Done"}
          </button>
        </header>

        <div className={styles.body}>
          <div className={styles.imageContainer}>
            <img
              src={post.image}
              alt="Publication"
              className={styles.image}
            />
          </div>

          <div className={styles.details}>
            <div className={styles.author}>
              <Avatar
                src={author?.avatar}
                alt={`${username}'s avatar`}
                size={32}
              />

              <strong>{username}</strong>
            </div>

            <textarea
              className={styles.textarea}
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Write a caption..."
              aria-label="Publication description"
              disabled={isSaving}
              autoFocus
            />

            {error && (
              <p
                className={styles.error}
                role="alert"
              >
                {error}
              </p>
            )}
          </div>
        </div>
      </form>
    </div>,
    document.body
  );
}

export default EditPostModal;