import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Modal from "../Modal/Modal.jsx";
import Avatar from "../Avatar/Avatar.jsx";
import { getConnections } from "../../services/user.service.js";
import styles from "./ConnectionsModal.module.scss";

export default function ConnectionsModal({ userId, kind, onClose }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getConnections(userId, kind, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setUsers(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Unable to load users.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [userId, kind]);

  return (
    <Modal
      title={kind === "followers" ? "Followers" : "Following"}
      className={styles.modal}
      onClose={onClose}
    >
      <div className={styles.list}>
        {loading && <p role="status">Loading...</p>}
        {error && <p role="alert">{error}</p>}
        {!loading && !error && users.length === 0 && (
          <p>{kind === "followers" ? "No followers yet." : "Not following anyone yet."}</p>
        )}
        {!loading && !error && users.map((user) => (
          <Link key={user._id} to={`/profile/${user._id}`}
            className={styles.user} onClick={onClose}>
            <Avatar src={user.avatar} alt="" size={44} />
            <div>
              <strong>{user.username}</strong>
              <span>{user.fullName}</span>
            </div>
          </Link>
        ))}
      </div>
    </Modal>
  );
}