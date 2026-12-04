import { useEffect } from "react";
import { createPortal } from "react-dom";

import styles from "./Toast.module.scss";

function Toast({
  message,
  onClose,
  duration = 2500,
}) {
  useEffect(() => {
    if (!message) return;

    const timeoutId = window.setTimeout(
      onClose,
      duration
    );

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [message, onClose, duration]);

  if (!message) return null;

  return createPortal(
    <div
      className={styles.toast}
      role="status"
      aria-live="polite"
    >
      {message}
    </div>,
    document.body
  );
}

export default Toast;