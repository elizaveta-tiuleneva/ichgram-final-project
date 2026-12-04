import styles from "./Input.module.scss";

function Input({
  type = "text",
  variant = "auth",
  className = "",
  ...props
}) {
  return (
    <input
      {...props}
      type={type}
      className={`${styles.input} ${styles[variant] || ""} ${className}`}
    />
  );
}

export default Input;