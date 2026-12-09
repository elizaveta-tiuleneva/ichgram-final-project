import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { usePostLikes } from "../../hooks/usePostLikes.js";
import { getFeedPosts } from "../../services/post.service.js";
import PostGrid from "../../components/PostGrid/PostGrid.jsx";
import PostDetailModal from "../../components/PostDetailModal/PostDetailModal.jsx";
import Toast from "../../components/Toast/Toast.jsx";
import styles from "./Explore.module.scss";

// Fisher-Yates: перемешиваем копию массива, не меняя исходную ленту.
function shufflePosts(publications) {
  const shuffled = [...publications];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function Explore() {
  const { user } = useAuth();
  const { postsVersion } = useOutletContext();
  const userId = user?._id || user?.id;
  const [posts, setPosts] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const selectedPost = posts.find((post) => post._id === selectedId);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      setSelectedId(null);
      try {
        const data = await getFeedPosts();
        const publications = Array.isArray(data) ? data : data.posts;
        if (!Array.isArray(publications)) throw new Error("Invalid publications response.");
        if (active) setPosts(shufflePosts(publications));
      } catch (error) {
        if (active) setError(error.response?.data?.message || "Unable to load publications.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [userId, postsVersion, reload]);

  function updatePost(updated) {
    setPosts((previous) => previous.map((post) => post._id === updated._id ? { ...post, ...updated } : post));
  }
  const { toggleLike, busyIds, likeError, clearLikeError } = usePostLikes(updatePost);

  function deletePost(id) {
    setPosts((previous) => previous.filter((post) => post._id !== id));
    setSelectedId(null);
  }

  return (
    <section className={styles.page} aria-label="Explore publications">
      {loading ? <p role="status" className={styles.status}>Loading publications...</p>
        : error ? <p role="alert" className={styles.status}>{error}{" "}
            <button type="button" onClick={() => setReload((value) => value + 1)}>Try again</button></p>
        : posts.length ? <PostGrid posts={posts} variant="explore" onPostClick={(post) => setSelectedId(post._id)} />
        : <p className={styles.status}>No publications yet.</p>}
      {selectedPost && (
        <PostDetailModal key={selectedId} post={selectedPost} onClose={() => setSelectedId(null)}
          onPostUpdated={updatePost} onPostDeleted={deletePost} onLike={toggleLike}
          likeBusy={busyIds.includes(selectedId)} />
      )}
      <Toast message={likeError} onClose={clearLikeError} />
    </section>
  );
}

export default Explore;