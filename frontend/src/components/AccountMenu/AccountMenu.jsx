import { useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth.js";
import Avatar from "../Avatar/Avatar.jsx";
import Modal from "../Modal/Modal.jsx";

import styles from "./AccountMenu.module.scss";

function AccountMenu({ onClose }) {
  const {
    user,
    accounts,
    switchAccount,
    logout,
    logoutAll,
  } = useAuth();

  const [error, setError] = useState("");
  const [isSwitching, setIsSwitching] = useState(false);

  const activeAccountId = String(user?.id || user?._id);

  async function handleSwitchAccount(accountId) {
    setError("");
    setIsSwitching(true);

    try {
      await switchAccount(accountId);
      onClose();
    } catch (error) {
      const status = error.response?.status;

      setError(
        status === 401 || status === 404
          ? "Your session has expired. Please log in again."
          : "Unable to switch accounts. Please try again."
      );
    } finally {
      setIsSwitching(false);
    }
  }

  async function handleLogout() {
    onClose();
    await logout();
  }

  function handleLogoutAll() {
    onClose();
    logoutAll();
  }

  return (
    <Modal
      title="Switch accounts"
      onClose={onClose}
      className={styles.modal}
    >
      <div className={styles.accounts}>
        {accounts.map((account) => {
          const isActive =
            String(account.id) === activeAccountId;

          return (
            <button
              key={account.id}
              type="button"
              className={styles.account}
              disabled={isActive || isSwitching}
              onClick={() => handleSwitchAccount(account.id)}
            >
              <Avatar
                src={account.avatar}
                alt=""
                size={44}
              />

              <div className={styles.accountInfo}>
                <span className={styles.username}>
                  {account.username}
                </span>

                <span className={styles.fullName}>
                  {account.fullName}
                </span>
              </div>

              {isActive && (
                <span className={styles.active}>✓</span>
              )}
            </button>
          );
        })}
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <div className={styles.actions}>
        <Link
          to="/login"
          onClick={onClose}
          className={styles.primary}
        >
          Log into existing account
        </Link>

        <Link
          to="/register"
          onClick={onClose}
          className={styles.primary}
        >
          Create new account
        </Link>

        <button type="button" onClick={handleLogout}>
          Log out
        </button>

        <button
          type="button"
          onClick={handleLogoutAll}
          className={styles.danger}
        >
          Log out of all accounts
        </button>
      </div>
    </Modal>
  );
}

export default AccountMenu;