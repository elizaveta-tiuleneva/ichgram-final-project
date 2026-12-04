import styles from "./Button.module.scss";

function Button({
  children,
  type = "button",
  variant = "primary",
  className = "",
  ...props
}) {
  return (
    <button
      {...props}
      type={type}
      className={`${styles.button} ${styles[variant] || ""} ${className}`}
    >
      {children}
    </button>
  );
}

export default Button;