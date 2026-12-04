import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import PasswordInput from "../../components/PasswordInput/PasswordInput.jsx";
import Button from "../../components/Button/Button.jsx";
import Input from "../../components/Input/Input.jsx";
import Logo from "../../components/Logo/Logo.jsx";
import Divider from "../../components/Divider/Divider.jsx";
import AuthSwitch from "../../components/AuthSwitch/AuthSwitch.jsx";
import phones from "../../assets/images/login-phones.png";
import styles from "./Login.module.scss";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      await login({
        identifier: identifier.trim(),
        password,
      });

      navigate("/home", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to log in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <div className={styles.phones}>
          <img src={phones} alt="ICHgram mobile application" />
        </div>

        <div className={styles.auth}>
          <div className={styles.loginBox}>
            <Logo variant="login" />

            <form className={styles.form} onSubmit={handleSubmit}>
              <Input
                type="text"
                name="identifier"
                placeholder="Username, or email"
                aria-label="Username or email"
                autoComplete="username"
                value={identifier}
                onChange={(event) => {
                  setIdentifier(event.target.value);
                  setError("");
                }}
                required
              />

              <PasswordInput
                name="password"
                placeholder="Password"
                aria-label="Password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                required
              />

              {error && (
                <p className={styles.error} role="alert">
                  {error}
                </p>
              )}

              <Button className={styles.submit} type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Logging in..." : "Log in"}
              </Button>
            </form>

            <Divider className={styles.divider} />

            <Link to="/reset-password" className={styles.forgotPassword}>
              Forgot password?
            </Link>
          </div>

          <AuthSwitch
            className={styles.registerBox}
            text="Don't have an account?"
            linkText="Sign up"
            to="/register"
          />
        </div>
      </div>
    </main>
  );
}

export default Login;
