import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Avatar from "../Avatar/Avatar.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { getUserProfile, searchUsers } from "../../services/user.service.js";
import styles from "./SearchPanel.module.scss";

function readRecent(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data) ? data.filter((id) => typeof id === "string").slice(0, 10) : [];
  } catch { return []; }
}

function SearchPanel({ onClose }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const storageKey = "ichgram-search-" + (user?._id || user?.id);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const term = query.trim();

  useEffect(() => {
    const controller = new AbortController();
    Promise.allSettled(readRecent(storageKey).map((id) => getUserProfile(id, controller.signal)))
      .then((items) => {
        if (!controller.signal.aborted) {
          setRecent(items.filter((item) => item.status === "fulfilled").map((item) => item.value));
        }
      });
    return () => controller.abort();
  }, [storageKey]);

  useEffect(() => {
    const controller = new AbortController();
    if (!term) return () => controller.abort();
    const timer = setTimeout(async () => {
      try {
        const data = await searchUsers(term, controller.signal);
        if (!controller.signal.aborted) setResults(data);
      } catch (error) {
        if (!controller.signal.aborted) setError(error.response?.data?.message || "Unable to search users.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [term]);

  function changeQuery(value) {
    if (value.trim() !== term) {
      setResults([]);
      setError("");
      setLoading(Boolean(value.trim()));
    }
    setQuery(value);
  }

  function openProfile(profile) {
    const id = String(profile._id);
    const ids = [id, ...readRecent(storageKey).filter((saved) => saved !== id)].slice(0, 10);
    try { localStorage.setItem(storageKey, JSON.stringify(ids)); } catch { /* storage may be unavailable */ }
    onClose();
    navigate(`/profile/${id}`);
  }

  return (
    <div className={styles.panel}>
      <div className={styles.field}>
        <input type="text" placeholder="Search" aria-label="Search users" value={query}
          maxLength={80} onChange={(event) => changeQuery(event.target.value)} />
        <button type="button" aria-label="Clear search" title="Clear search"
          onClick={() => changeQuery("")} className={styles.clear}>×</button>
      </div>
      <section className={styles.results} aria-label={term ? "Search results" : "Recent searches"}>
        {!term && <h3>Recent</h3>}
        {term && loading && <p role="status">Searching...</p>}
        {term && error && <p role="alert">{error}</p>}
        {term && !loading && !error && !results.length && <p>No users found.</p>}
        {!term && !recent.length && <p>No recent searches.</p>}
        {(term ? results : recent).map((profile) => (
          <button key={profile._id} type="button" className={styles.user}
            onClick={() => openProfile(profile)}>
            <Avatar src={profile.avatar} alt="" size={38} />
            <span>{profile.username}</span>
          </button>
        ))}
      </section>
    </div>
  );
}

export default SearchPanel;
