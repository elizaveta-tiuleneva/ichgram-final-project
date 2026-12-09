import { useEffect, useState } from "react";

import {
  Link,
  useParams,
  useOutletContext,
} from "react-router-dom";

import {
  Camera,
  Link2,
  Settings,
} from "lucide-react";

import { usePostLikes } from "../../hooks/usePostLikes.js";
import { useAuth } from "../../hooks/useAuth.js";

import {
  getUserProfile,
  setUserFollow,
} from "../../services/user.service.js";

import { getUserPosts } from "../../services/post.service.js";

import Avatar from "../../components/Avatar/Avatar.jsx";
import AccountMenu from "../../components/AccountMenu/AccountMenu.jsx";
import PostGrid from "../../components/PostGrid/PostGrid.jsx";
import PostDetailModal from "../../components/PostDetailModal/PostDetailModal.jsx";
import ConnectionsModal from "../../components/ConnectionsModal/ConnectionsModal.jsx";
import Toast from "../../components/Toast/Toast.jsx";

import styles from "./Profile.module.scss";

function Profile() {
  const { user } = useAuth();

  const { postsVersion } = useOutletContext();

  const { userId } = useParams();

  const currentUserId = String(
    user?.id || user?._id
  );

  const profileId =
    userId || currentUserId;

  const isOwnProfile =
    profileId === currentUserId;

  const [profile, setProfile] =
    useState(null);

  const [posts, setPosts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [showAccountMenu, setShowAccountMenu] =
    useState(false);

  const [selectedPost, setSelectedPost] =
    useState(null);

  const [connections, setConnections] = useState(null);

  const [followBusy, setFollowBusy] =
    useState(false);

  const [followError, setFollowError] =
    useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      setLoading(true);
      setError("");
      setFollowError("");
      setSelectedPost(null);
      setConnections(null);

      try {
        const [
          profileData,
          postsData,
        ] = await Promise.all([
          getUserProfile(profileId),
          getUserPosts(profileId),
        ]);

        const publications =
          Array.isArray(postsData)
            ? postsData
            : postsData.posts;

        if (!Array.isArray(publications)) {
          throw new Error(
            "Invalid publications response."
          );
        }

        if (!cancelled) {
          setProfile(profileData);
          setPosts(publications);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error.response?.status === 404
              ? "User not found."
              : "Unable to load profile."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [
    profileId,
    user,
    postsVersion,
  ]);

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
          ? {
              ...post,
              ...updatedPost,
            }
          : post
      )
    );

    setSelectedPost((previousPost) =>
      previousPost?._id === updatedPost._id
        ? {
            ...previousPost,
            ...updatedPost,
          }
        : previousPost
    );
  };

  const {
    toggleLike,
    busyIds,
    likeError,
    clearLikeError,
  } = usePostLikes(handlePostUpdated);

  const handlePostDeleted = (postId) => {
    setPosts((previousPosts) =>
      previousPosts.filter(
        (post) => post._id !== postId
      )
    );

    setSelectedPost(null);
  };

  if (loading) {
    return (
      <p className={styles.status}>
        Loading...
      </p>
    );
  }

  if (error || !profile) {
    return (
      <p
        className={styles.status}
        role="alert"
      >
        {error || "User not found."}
      </p>
    );
  }

  const postsCount = posts.length;

  const followersCount =
    profile.followers?.length || 0;

  const followingCount =
    profile.following?.length || 0;

  const isFollowing =
    (profile.followers || []).some(
      (id) => String(id) === currentUserId
    );

  async function handleFollow() {
    if (followBusy || isOwnProfile) {
      return;
    }

    setFollowBusy(true);
    setFollowError("");

    try {
      const result = await setUserFollow(
        profileId,
        !isFollowing
      );

      setProfile((previous) => {
        if (
          String(previous?._id) !== profileId
        ) {
          return previous;
        }

        const followers =
          (previous.followers || []).filter(
            (id) => String(id) !== currentUserId
          );

        if (result.isFollowing) {
          followers.push(currentUserId);
        }

        return {
          ...previous,
          followers,
        };
      });

      setPosts((previous) =>
        previous.map((post) =>
          String(post.author?._id) === profileId
            ? {
                ...post,
                isFollowing: result.isFollowing,
              }
            : post
        )
      );
    } catch (error) {
      setFollowError(
        error.response?.data?.message ||
          "Unable to update follow."
      );
    } finally {
      setFollowBusy(false);
    }
  }

  return (
    <section className={styles.profile}>
      <header className={styles.header}>
        <div className={styles.avatarColumn}>
          <div className={styles.avatarRing}>
            <Avatar
              src={profile.avatar}
              alt={`${profile.username}'s avatar`}
              size={150}
            />
          </div>
        </div>

        <div className={styles.information}>
          <div className={styles.topRow}>
            <h1 className={styles.username}>
              {profile.username}
            </h1>

            {!isOwnProfile && (
              <>
                <button
                  type="button"
                  className={`${styles.followButton} ${
                    isFollowing
                      ? styles.following
                      : ""
                  }`}
                  onClick={handleFollow}
                  disabled={followBusy}
                  aria-pressed={isFollowing}
                >
                  {isFollowing
                    ? "Following"
                    : "Follow"}
                </button>

                <Link
                  to={`/messages/${profileId}`}
                  className={styles.editButton}
                >
                  Message
                </Link>
              </>
            )}

            {isOwnProfile && (
              <>
                <Link
                  to="/profile/edit"
                  className={styles.editButton}
                >
                  Edit profile
                </Link>

                <button
                  type="button"
                  className={styles.settingsButton}
                  aria-label="Account settings"
                  onClick={() =>
                    setShowAccountMenu(true)
                  }
                >
                  <Settings size={22} />
                </button>
              </>
            )}
          </div>

          {followError && (
            <p
              role="alert"
              className={styles.followError}
            >
              {followError}
            </p>
          )}

          <div className={styles.statistics}>
            <span>
              <strong>{postsCount}</strong>
              {" "}

              {postsCount === 1
                ? "post"
                : "posts"}
            </span>

            <button type="button" className={styles.statButton}
              onClick={() => setConnections("followers")}>
              <strong>{followersCount}</strong>{" "}
              {followersCount === 1 ? "follower" : "followers"}
            </button>

            <button type="button" className={styles.statButton}
              onClick={() => setConnections("following")}>
              <strong>{followingCount}</strong>{" "}following
            </button>
          </div>

          {profile.bio && (
            <p className={styles.bio}>
              {profile.bio}
            </p>
          )}

          {profile.website &&
            /^https?:\/\//i.test(profile.website) && (
              <a
                href={profile.website}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.website}
              >
                <Link2 size={14} />

                {profile.website.replace(
                  /^https?:\/\//i,
                  ""
                )}
              </a>
            )}
        </div>
      </header>

      <div className={styles.posts}>
        {posts.length > 0 ? (
          <PostGrid
            posts={posts}
            onPostClick={handleOpenPost}
          />
        ) : (
          <div className={styles.emptyPosts}>
            <div className={styles.cameraIcon}>
              <Camera
                size={32}
                strokeWidth={1.5}
              />
            </div>

            <h2>No posts yet</h2>

            {isOwnProfile && (
              <p>
                Your photos will appear here.
              </p>
            )}
          </div>
        )}
      </div>

      {connections && (
        <ConnectionsModal
          key={profileId + connections}
          userId={profileId}
          kind={connections}
          onClose={() => setConnections(null)}
        />
      )}

      {showAccountMenu && (
        <AccountMenu
          onClose={() =>
            setShowAccountMenu(false)
          }
        />
      )}

      {selectedPost && (
        <PostDetailModal
          key={selectedPost._id}
          post={selectedPost}
          onClose={handleClosePost}
          onPostUpdated={handlePostUpdated}
          onLike={toggleLike}
          likeBusy={busyIds.includes(
            selectedPost._id
          )}
          onPostDeleted={handlePostDeleted}
        />
      )}

      <Toast
        message={likeError}
        onClose={clearLikeError}
      />
    </section>
  );
}

export default Profile;