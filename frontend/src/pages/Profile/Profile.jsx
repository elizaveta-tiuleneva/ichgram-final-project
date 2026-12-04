import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Camera, Link2, Settings } from "lucide-react";

import { useAuth } from "../../hooks/useAuth.js";
import { getUserProfile } from "../../services/user.service.js";
import { getUserPosts } from "../../services/post.service.js";

import Avatar from "../../components/Avatar/Avatar.jsx";
import AccountMenu from "../../components/AccountMenu/AccountMenu.jsx";
import PostGrid from "../../components/PostGrid/PostGrid.jsx";
import PostDetailModal from "../../components/PostDetailModal/PostDetailModal.jsx";

import styles from "./Profile.module.scss";

function Profile() {
  const { user } = useAuth();
  const { userId } = useParams();

  const currentUserId = String(user?.id || user?._id);
  const profileId = userId || currentUserId;

  const isOwnProfile = profileId === currentUserId;

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAccountMenu, setShowAccountMenu] = useState(false);

  const [selectedPost, setSelectedPost] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      setLoading(true);
      setError("");
      setSelectedPost(null);

      try {
        const [profileData, postsData] = await Promise.all([
          getUserProfile(profileId),
          getUserPosts(profileId),
        ]);

        const publications = Array.isArray(postsData)
          ? postsData
          : postsData.posts;

        if (!Array.isArray(publications)) {
          throw new Error("Invalid publications response.");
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
              : "Unable to load profile.",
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
  }, [profileId, user]);

  const handleOpenPost = (post) => {
    setSelectedPost(post);
  };

  const handleClosePost = () => {
    setSelectedPost(null);
  };

  const handlePostUpdated = (updatedPost) => {
    setPosts((previousPosts) =>
      previousPosts.map((post) =>
        post._id === updatedPost._id ? { ...post, ...updatedPost } : post,
      ),
    );

    setSelectedPost((previousPost) =>
      previousPost?._id === updatedPost._id
        ? { ...previousPost, ...updatedPost }
        : previousPost,
    );
  };

  const handlePostDeleted = (postId) => {
    setPosts((previousPosts) =>
      previousPosts.filter((post) => post._id !== postId),
    );

    setSelectedPost(null);
  };

  if (loading) {
    return <p className={styles.status}>Loading...</p>;
  }

  if (error || !profile) {
    return (
      <p className={styles.status} role="alert">
        {error || "User not found."}
      </p>
    );
  }

  const postsCount = posts.length;
  const followersCount = profile.followers?.length || 0;
  const followingCount = profile.following?.length || 0;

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
            <h1 className={styles.username}>{profile.username}</h1>

            {isOwnProfile && (
              <>
                <Link to="/profile/edit" className={styles.editButton}>
                  Edit profile
                </Link>

                <button
                  type="button"
                  className={styles.settingsButton}
                  aria-label="Account settings"
                  onClick={() => setShowAccountMenu(true)}
                >
                  <Settings size={22} />
                </button>
              </>
            )}
          </div>

          <div className={styles.statistics}>
            <span>
              <strong>{postsCount}</strong>{" "}
              {postsCount === 1 ? "post" : "posts"}
            </span>

            <span>
              <strong>{followersCount}</strong> followers
            </span>

            <span>
              <strong>{followingCount}</strong> following
            </span>
          </div>

          {profile.bio && <p className={styles.bio}>{profile.bio}</p>}

          {profile.website && /^https?:\/\//i.test(profile.website) && (
            <a
              href={profile.website}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.website}
            >
              <Link2 size={14} />

              {profile.website.replace(/^https?:\/\//i, "")}
            </a>
          )}
        </div>
      </header>

      <div className={styles.posts}>
        {posts.length > 0 ? (
          <PostGrid posts={posts} onPostClick={handleOpenPost} />
        ) : (
          <div className={styles.emptyPosts}>
            <div className={styles.cameraIcon}>
              <Camera size={32} strokeWidth={1.5} />
            </div>

            <h2>No posts yet</h2>

            {isOwnProfile && <p>Your photos will appear here.</p>}
          </div>
        )}
      </div>

      {showAccountMenu && (
        <AccountMenu onClose={() => setShowAccountMenu(false)} />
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
    </section>
  );
}

export default Profile;
