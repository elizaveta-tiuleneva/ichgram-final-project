import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Button from "../../components/Button/Button.jsx";
import Input from "../../components/Input/Input.jsx";
import Logo from "../../components/Logo/Logo.jsx";
import Divider from "../../components/Divider/Divider.jsx";
import api from "../../services/api.js";
import lock from "../../assets/icons/lock.svg";
import styles from "./ResetPassword.module.scss";

function ResetPassword() {
  const { hash } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get("token");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setSuccess("");
    if (token && password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const response = token
        ? await api.post("/auth/reset-password", { token, password })
        : await api.post("/auth/forgot-password", { identifier: identifier.trim() });
      setSuccess(response.data.message);
      setPassword("");
      setConfirm("");
    } catch (error) {
      setError(error.response?.data?.message || "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/login"><Logo variant="header" /></Link>
      </header>
      <main className={styles.main}>
        <div className={styles.resetBox}>
          <div className={styles.content}>
            <img src={lock} alt="" className={styles.lock} />
            <h1 className={styles.title}>{token ? "Choose a new password" : "Trouble logging in?"}</h1>
            <p className={styles.description}>
              {token ? "Enter and confirm your new password." :
                "Enter your email or username and we'll send you a link to reset your password."}
            </p>
            {!(token && success) && (
              <form className={styles.form} onSubmit={handleSubmit}>
                {token ? (
                  <>
                    <Input variant="reset" type="password" placeholder="New password"
                      aria-label="New password" autoComplete="new-password"
                      minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
                    <Input variant="reset" type="password" placeholder="Confirm password"
                      aria-label="Confirm password" autoComplete="new-password"
                      minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
                  </>
                ) : (
                  <Input variant="reset" type="text" placeholder="Email or Username"
                    aria-label="Email or Username" autoComplete="username"
                    value={identifier} onChange={(e) => setIdentifier(e.target.value)} required />
                )}
                <Button type="submit" disabled={busy}>
                  {busy ? "Please wait..." : token ? "Save new password" : "Reset your password"}
                </Button>
              </form>
            )}
            {error && <p className={styles.description} role="alert">{error}</p>}
            {success && <p className={styles.description} role="status">{success}</p>}
            <Divider className={styles.divider} />
            <Link to="/register" className={styles.createAccount}>Create new account</Link>
          </div>
          <Link to="/login" className={styles.backToLogin}>Back to login</Link>
        </div>
      </main>
    </div>
  );
}

export default ResetPassword;