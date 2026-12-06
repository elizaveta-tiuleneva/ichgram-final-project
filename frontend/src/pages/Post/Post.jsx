import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import { usePostLikes } from "../../hooks/usePostLikes.js";
import Toast from "../../components/Toast/Toast.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { getPostById } from "../../services/post.service.js";

import PostDetailModal from "../../components/PostDetailModal/PostDetailModal.jsx";

import styles from "./Post.module.scss";

function Post() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const currentUserId = user?._id || user?.id;

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadPost() {
      setLoading(true);
      setError("");
      setPost(null);

      try {
        const data = await getPostById(postId);
        const publication = data.post ?? data;

        if (!publication?._id) {
          throw new Error("Invalid publication response.");
        }

        if (!cancelled) {
          setPost(publication);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error.response?.status === 404
              ? "Publication not found."
              : error.response?.data?.message ||
                  "Unable to load publication."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadPost();

    return () => {
      cancelled = true;
    };
  }, [postId, currentUserId]);

  const handleClose = () => {
    navigate("/home", { replace: true });
  };

  const handlePostUpdated = (updatedPost) => {
    setPost((previousPost) =>
      previousPost?._id === updatedPost._id
        ? { ...previousPost, ...updatedPost }
        : previousPost
    );
  };

  const { toggleLike, busyIds, likeError, clearLikeError } = usePostLikes(handlePostUpdated);

  const handlePostDeleted = () => {
    setPost(null);
  };

  if (loading) {
    return (
      <section className={styles.page}>
        <p role="status">
          Loading publication...
        </p>
      </section>
    );
  }

  if (error || !post) {
    return (
      <section className={styles.page}>
        <h1 className={styles.title}>
          {error || "Publication not found."}
        </h1>

        <p className={styles.description}>
          This publication may have been removed
          or is no longer available.
        </p>

        <Link
          to="/home"
          className={styles.link}
        >
          Back to home
        </Link>
      </section>
    );
  }

  return (
    <section className={styles.page}>
      <PostDetailModal
        key={post._id}
        post={post}
        onClose={handleClose}
        onPostUpdated={handlePostUpdated}
          onLike={toggleLike}
          likeBusy={busyIds.includes(post._id)}
        onPostDeleted={handlePostDeleted}
      />
      <Toast message={likeError} onClose={clearLikeError} />
    </section>
  );
}

export default Post;
