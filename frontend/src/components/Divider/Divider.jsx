import styles from "./Divider.module.scss";

function Divider({
  children = "OR",
  className = "",
}) {
  return (
    <div className={`${styles.divider} ${className}`}>
      <span>{children}</span>
    </div>
  );
}

export default Divider;