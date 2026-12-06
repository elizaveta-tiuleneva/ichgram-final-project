import { useId } from "react";
import { createPortal } from "react-dom";

import Overlay from "../Overlay/Overlay.jsx";
import { useDialog } from "../../hooks/useDialog.js";

import styles from "./Drawer.module.scss";

function Drawer({
  title,
  children,
  onClose,
  variant = "default",
}) {
  const titleId = useId();
  const dialogRef = useDialog(onClose, false);

  return createPortal(
    <>
      <Overlay onClose={onClose} variant="drawer" />

      <section
        ref={dialogRef}
        className={`${styles.drawer} ${styles[variant] || ""}`}
        role="dialog"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className={styles.header}>
          <h2 id={titleId}>{title}</h2>

          <button
            type="button"
            className={styles.close}
            aria-label="Close panel"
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

export default Drawer;