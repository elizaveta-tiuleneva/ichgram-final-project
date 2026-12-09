import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../Avatar/Avatar.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { getNotifications } from "../../services/notification.service.js";
import styles from "./NotificationsPanel.module.scss";

const messages = {
  like: "liked your photo.",
  comment: "commented on your photo.",
  commentLike: "liked your comment.",
  follow: "started following.",
  newPost: "shared a new post.",
};

function formatTime(date) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes} m.`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h.`;
  return `${Math.floor(minutes / 1440)} d.`;
}

function NotificationsPanel({ onClose }) {
  const { user } = useAuth();
  const userId = user?._id || user?.id;
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    async function load() {
      try {
        const data = await getNotifications(controller.signal);
        if (!controller.signal.aborted) {
          setEntries(data);
          setError("");
        }
      } catch (error) {
        if (!controller.signal.aborted) setError(error.response?.data?.message || "Unable to load notifications.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    const timer = window.setInterval(load, 10000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [userId, retry]);

  return (
    <section className={styles.panel} aria-label="Recent notifications">
      <h3>New</h3>
      {loading && <p role="status" className={styles.status}>Loading...</p>}
      {error && <p role="alert" className={styles.status}>{error}{" "}
        <button type="button" onClick={() => { setLoading(true); setRetry((n) => n + 1); }}>Try again</button></p>}
      {!loading && !error && !entries.length && <p className={styles.status}>No notifications yet.</p>}
      {entries.map((entry) => (
        <div key={entry._id} className={styles.entry}>
          <Link to={`/profile/${entry.actor._id}`} onClick={onClose} aria-label={entry.actor.username}>
            <Avatar src={entry.actor.avatar} alt="" size={40} />
          </Link>
          <p>
            <Link to={`/profile/${entry.actor._id}`} onClick={onClose}><strong>{entry.actor.username}</strong></Link>{" "}
            {messages[entry.type] || "interacted with your account."}{" "}
            <time dateTime={entry.createdAt}>{formatTime(entry.createdAt)}</time>
          </p>
          {entry.post && (
            <Link to={`/posts/${entry.post._id}`} onClick={onClose} aria-label="Open post">
              <img className={styles.preview} src={entry.post.image} alt="" />
            </Link>
          )}
        </div>
      ))}
    </section>
  );
}

export default NotificationsPanel;