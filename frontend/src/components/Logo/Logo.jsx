import logo from "../../assets/icons/logo.svg";
import styles from "./Logo.module.scss";

function Logo({
  variant = "login",
  className = "",
}) {
  return (
    <img
      src={logo}
      alt="ICHgram"
      className={`${styles.logo} ${styles[variant] || ""} ${className}`}
    />
  );
}

export default Logo;