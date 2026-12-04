import { useId } from "react";
import { createPortal } from "react-dom";

import Overlay from "../Overlay/Overlay.jsx";
import { useDialog } from "../../hooks/useDialog.js";

import styles from "./Modal.module.scss";

function Modal({
  title,
  children,
  onClose,
  className = "",
}) {
  const titleId = useId();
  const dialogRef = useDialog(onClose);

  return createPortal(
    <>
      <Overlay onClose={onClose} variant="modal" />

      <section
        ref={dialogRef}
        className={`${styles.modal} ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className={styles.header}>
          <h2 id={titleId}>{title}</h2>

          <button
            type="button"
            className={styles.close}
            aria-label="Close modal"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className={styles.content}>
          {children}
        </div>
      </section>
    </>,
    document.body
  );
}

export default Modal;