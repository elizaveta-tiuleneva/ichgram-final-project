import styles from "./Overlay.module.scss";

function Overlay({ onClose, variant = "modal" }) {
  return (
    <div
      className={`${styles.overlay} ${styles[variant]}`}
      onClick={onClose}
      aria-hidden="true"
    />
  );
}

export default Overlay;