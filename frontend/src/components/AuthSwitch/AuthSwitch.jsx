import { Link } from "react-router-dom";
import styles from "./AuthSwitch.module.scss";

function AuthSwitch({
  text,
  linkText,
  to,
  className = "",
}) {
  return (
    <div className={`${styles.container} ${className}`}>
      <p>
        {text} <Link to={to}>{linkText}</Link>
      </p>
    </div>
  );
}

export default AuthSwitch;