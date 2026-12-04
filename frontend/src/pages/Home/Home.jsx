import { useEffect, useState } from "react";

import { useAuth } from "../../hooks/useAuth.js";
import { getFeedPosts } from "../../services/post.service.js";

import PostCard from "../../components/PostCard/PostCard.jsx";
import FeedComplete from "../../components/FeedComplete/FeedComplete.jsx";
import PostDetailModal from "../../components/PostDetailModal/PostDetailModal.jsx";

import styles from "./Home.module.scss";

function Home() {
  const { user } = useAuth();

  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedPost, setSelectedPost] = useState(null);

  const currentUserId = user?._id || user?.id;

  useEffect(() => {
    let isActive = true;

    async function loadPosts() {
      setIsLoading(true);
      setError("");
      setSelectedPost(null);

      try {
        const data = await getFeedPosts();

        const publications = Array.isArray(data)
          ? data
          : data.posts;

        if (!Array.isArray(publications)) {
          throw new Error("Invalid feed response.");
        }

        if (isActive) {
          setPosts(publications);
        }
      } catch (error) {
        if (isActive) {
          setPosts([]);

          setError(
            error.response?.data?.message ||
              "Unable to load publications. Please try again."
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadPosts();

    return () => {
      isActive = false;
    };
  }, [currentUserId, reloadKey]);

  const handleOpenPost = (post) => {
    setSelectedPost(post);
  };

  const handleClosePost = () => {
    setSelectedPost(null);
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts((previousPosts) =>
      previousPosts.map((post) =>
        post._id === updatedPost._id
          ? { ...post, ...updatedPost }
          : post
      )
    );

    setSelectedPost((previousPost) =>
      previousPost?._id === updatedPost._id
        ? { ...previousPost, ...updatedPost }
        : previousPost
    );
  };

  const handlePostDeleted = (postId) => {
    setPosts((previousPosts) =>
      previousPosts.filter(
        (post) => post._id !== postId
      )
    );

    setSelectedPost(null);
  };

  return (
    <main className={styles.home}>
      {isLoading ? (
        <div
          className={styles.status}
          role="status"
        >
          <span className={styles.spinner} />

          <p>Loading publications...</p>
        </div>
      ) : error ? (
        <div
          className={styles.status}
          role="alert"
        >
          <p className={styles.error}>
            {error}
          </p>

          <button
            type="button"
            className={styles.retryButton}
            onClick={() =>
              setReloadKey((key) => key + 1)
            }
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          {posts.length > 0 && (
            <section
              className={styles.feed}
              aria-label="Publications"
            >
              {posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  currentUserId={currentUserId}
                  onOpen={handleOpenPost}
                />
              ))}
            </section>
          )}

          <FeedComplete />
        </>
      )}

      {selectedPost && (
        <PostDetailModal
          key={selectedPost._id}
          post={selectedPost}
          onClose={handleClosePost}
          onPostUpdated={handlePostUpdated}
          onPostDeleted={handlePostDeleted}
        />
      )}
    </main>
  );
}

export default Home;