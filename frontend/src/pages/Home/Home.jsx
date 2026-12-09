import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setPosts, updatePost, removePost, updateFollowing } from "../../store/slices/postsSlice.js";
import { useOutletContext, useNavigate } from "react-router-dom";

import { usePostLikes } from "../../hooks/usePostLikes.js";
import Toast from "../../components/Toast/Toast.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { setUserFollow } from "../../services/user.service.js";
import { getFeedPosts } from "../../services/post.service.js";

import PostCard from "../../components/PostCard/PostCard.jsx";
import FeedComplete from "../../components/FeedComplete/FeedComplete.jsx";
import PostDetailModal from "../../components/PostDetailModal/PostDetailModal.jsx";

import styles from "./Home.module.scss";

function Home() {
  const { user } = useAuth();
  const { postsVersion } = useOutletContext();
  const navigate = useNavigate();

  const dispatch = useDispatch();
  const sessionEpoch = useSelector((state) => state.auth.sessionEpoch);
  const dispatchForSession = useCallback(
    (action) => dispatch({
      ...action,
      meta: { ...action.meta, sessionEpoch },
    }),
    [dispatch, sessionEpoch]
  );
  const posts = useSelector(state => state.posts.items);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedPost, setSelectedPost] = useState(null);
  const [followingBusy, setFollowingBusy] = useState(false);
  const [followError, setFollowError] = useState("");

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
          dispatchForSession(setPosts(publications));
        }
      } catch (error) {
        if (isActive) {
          dispatchForSession(setPosts([]));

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
  }, [currentUserId, reloadKey, postsVersion, dispatchForSession]);

  const handleOpenPost = (post) => {
    setSelectedPost(post);
  };

  const handleClosePost = () => {
    setSelectedPost(null);
  };

  const handlePostUpdated = (updatedPost) => {
    dispatchForSession(updatePost(updatedPost));

    setSelectedPost((previousPost) =>
      previousPost?._id === updatedPost._id
        ? { ...previousPost, ...updatedPost }
        : previousPost
    );
  };

  const { toggleLike, busyIds, likeError, clearLikeError } = usePostLikes(handlePostUpdated);

  const handlePostDeleted = (postId) => {
    dispatchForSession(removePost(postId));

    setSelectedPost(null);
  };

  async function handleFollow(authorId) {
    if (followingBusy || !authorId || String(authorId) === String(currentUserId)) return;
    const publication = posts.find((post) => String(post.author?._id) === String(authorId));
    if (!publication) return;
    setFollowingBusy(true);
    setFollowError("");
    try {
      const result = await setUserFollow(authorId, !publication.isFollowing);
      dispatchForSession(updateFollowing({ authorId, isFollowing: result.isFollowing }));
      setSelectedPost((previous) => previous && String(previous.author?._id) === String(authorId)
        ? { ...previous, isFollowing: result.isFollowing } : previous);
    } catch (error) {
      setFollowError(error.response?.data?.message || "Unable to update follow.");
    } finally {
      setFollowingBusy(false);
    }
  }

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
                  onOpenProfile={(id) => id && navigate(`/profile/${id}`)}
                  onFollow={followingBusy ? undefined : handleFollow}
                  onLike={toggleLike}
                  likeBusy={busyIds.includes(post._id)}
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
          onLike={toggleLike}
          likeBusy={busyIds.includes(selectedPost._id)}
          onPostDeleted={handlePostDeleted}
        />
      )}
      {followError && <p role="alert" className={styles.error}>{followError}</p>}
      <Toast message={likeError} onClose={clearLikeError} />
    </main>
  );
}

export default Home;