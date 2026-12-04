import { createPortal } from "react-dom";

import styles from "./PostMenu.module.scss";

function PostMenu({
  isOwnPost = false,
  onClose,
  onDelete,
  onEdit,
  onGoToPost,
  onCopyLink,
}) {
  return createPortal(
    <div
      className={styles.overlay}
      onClick={onClose}
    >
      <div
        className={styles.menu}
        role="dialog"
        aria-modal="true"
        aria-label="Publication options"
        onClick={(event) => event.stopPropagation()}
      >
        {isOwnPost && (
          <>
            <button
              type="button"
              className={`${styles.button} ${styles.deleteButton}`}
              onClick={onDelete}
              disabled={!onDelete}
            >
              Delete
            </button>

            <button
              type="button"
              className={styles.button}
              onClick={onEdit}
              disabled={!onEdit}
            >
              Edit
            </button>
          </>
        )}

        <button
          type="button"
          className={styles.button}
          onClick={onGoToPost}
          disabled={!onGoToPost}
        >
          Go to post
        </button>

        <button
          type="button"
          className={styles.button}
          onClick={onCopyLink}
          disabled={!onCopyLink}
        >
          Copy link
        </button>

        <button
          type="button"
          className={styles.button}
          onClick={onClose}
        >
          Cancel
        </button>
      </div>
    </div>,
    document.body
  );
}

export default PostMenu;