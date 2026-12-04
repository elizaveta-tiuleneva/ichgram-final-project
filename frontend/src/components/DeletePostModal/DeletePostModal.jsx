import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { deletePost } from "../../services/post.service.js";

import styles from "./DeletePostModal.module.scss";

function DeletePostModal({
  post,
  onClose,
  onDeleted,
}) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isDeleting) {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [isDeleting, onClose]);

  const handleDelete = async () => {
    if (isDeleting) return;

    setIsDeleting(true);
    setError("");

    try {
      await deletePost(post._id);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to delete publication. Please try again."
      );

      setIsDeleting(false);
      return;
    }

    setIsDeleting(false);
    onDeleted(post._id);
  };

  const handleClose = () => {
    if (!isDeleting) {
      onClose();
    }
  };

  return createPortal(
    <div
      className={styles.overlay}
      onClick={handleClose}
    >
      <section
        className={styles.modal}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-post-title"
        aria-describedby="delete-post-description"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.content}>
          <h2 id="delete-post-title">
            Delete post?
          </h2>

          <p id="delete-post-description">
            Are you sure you want to delete this post?
            This action cannot be undone.
          </p>

          {error && (
            <p
              className={styles.error}
              role="alert"
            >
              {error}
            </p>
          )}
        </div>

        <button
          type="button"
          className={`${styles.button} ${styles.deleteButton}`}
          onClick={handleDelete}
          disabled={isDeleting}
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </button>

        <button
          type="button"
          className={styles.button}
          onClick={handleClose}
          disabled={isDeleting}
          autoFocus
        >
          Cancel
        </button>
      </section>
    </div>,
    document.body
  );
}

export default DeletePostModal;