import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/Button/Button.jsx";
import Input from "../../components/Input/Input.jsx";
import Logo from "../../components/Logo/Logo.jsx";
import Divider from "../../components/Divider/Divider.jsx";
import lock from "../../assets/icons/lock.svg";
import styles from "./ResetPassword.module.scss";

function ResetPassword() {
  const [identifier, setIdentifier] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/login">
          <Logo variant="header" />
        </Link>
      </header>

      <main className={styles.main}>
        <div className={styles.resetBox}>
          <div className={styles.content}>
            <img src={lock} alt="" className={styles.lock} />

            <h1 className={styles.title}>Trouble logging in?</h1>

            <p className={styles.description}>
              Enter your email, phone, or username and we'll send you a link to
              get back into your account.
            </p>

            <form className={styles.form} onSubmit={handleSubmit}>
              <Input variant="reset"
                type="text"
                name="identifier"
                placeholder="Email or Username"
                aria-label="Email or Username"
                autoComplete="username"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                required
              />

              <Button type="submit">Reset your password</Button>
            </form>

            <Divider className={styles.divider} />

            <Link to="/register" className={styles.createAccount}>
              Create new account
            </Link>
          </div>

          <Link to="/login" className={styles.backToLogin}>
            Back to login
          </Link>
        </div>
      </main>
    </div>
  );
}

export default ResetPassword;
