import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link2 } from "lucide-react";

import { useAuth } from "../../hooks/useAuth.js";

import {
  updateUserProfile,
  uploadUserAvatar,
  deleteUserAvatar,
} from "../../services/user.service.js";

import Avatar from "../../components/Avatar/Avatar.jsx";
import Modal from "../../components/Modal/Modal.jsx";

import styles from "./EditProfile.module.scss";

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const maxImageSize = 5 * 1024 * 1024;

function EditProfile() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    username: user?.username || "",
    website: user?.website || "",
    bio: user?.bio || "",
  });

  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");

  const [saving, setSaving] = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const username = formData.username.trim().toLowerCase();
    let website = formData.website.trim();

    if (!/^[a-zA-Z0-9._]{3,30}$/.test(username)) {
      setError(
        "Username must contain 3–30 letters, numbers, dots or underscores."
      );
      return;
    }

    if (formData.bio.length > 150) {
      setError("Bio must not exceed 150 characters.");
      return;
    }

    if (website) {
      if (!/^[a-z][a-z0-9+.-]*:/i.test(website)) {
        website = `https://${website}`;
      }

      try {
        const url = new URL(website);

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Invalid website.");
        }
      } catch {
        setError("Please enter a valid website URL.");
        return;
      }
    }

    setSaving(true);

    try {
      await updateUserProfile({
        username,
        website,
        bio: formData.bio.trim(),
      });

      await refreshUser();

      navigate("/profile");
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to save profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  function openPhotoModal() {
    setPhotoError("");
    setShowPhotoModal(true);
  }

  function closePhotoModal() {
    if (!photoLoading) {
      setShowPhotoModal(false);
      setPhotoError("");
    }
  }

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) {
      return;
    }

    setPhotoError("");

    if (!allowedImageTypes.includes(file.type)) {
      setPhotoError(
        "Only JPEG, PNG and WebP images are allowed."
      );
      return;
    }

    if (file.size > maxImageSize) {
      setPhotoError("Image must not exceed 5 MB.");
      return;
    }

    setPhotoLoading(true);

    try {
      await uploadUserAvatar(file);
      await refreshUser();

      setShowPhotoModal(false);
    } catch (error) {
      setPhotoError(
        error.response?.data?.message ||
          "Unable to upload photo. Please try again."
      );
    } finally {
      setPhotoLoading(false);
    }
  }

  async function handleRemovePhoto() {
    setPhotoError("");
    setPhotoLoading(true);

    try {
      await deleteUserAvatar();
      await refreshUser();

      setShowPhotoModal(false);
    } catch (error) {
      setPhotoError(
        error.response?.data?.message ||
          "Unable to remove photo. Please try again."
      );
    } finally {
      setPhotoLoading(false);
    }
  }

  return (
    <section className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.title}>
          Edit profile
        </h1>

        <div className={styles.photoCard}>
          <Avatar
            src={user?.avatar}
            alt="Profile photo"
            size={56}
          />

          <div className={styles.userInfo}>
            <strong className={styles.username}>
              {user?.username}
            </strong>

            <p className={styles.description}>
              {user?.bio || user?.fullName}
            </p>
          </div>

          <button
            type="button"
            className={`${styles.primaryButton} ${styles.newPhoto}`}
            onClick={openPhotoModal}
            disabled={photoLoading || saving}
          >
            New photo
          </button>
        </div>

        <form
          className={styles.form}
          onSubmit={handleSubmit}
        >
          <div className={styles.field}>
            <label htmlFor="username">
              Username
            </label>

            <input
              id="username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              maxLength={30}
              autoComplete="username"
              required
              disabled={saving || photoLoading}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="website">
              Website
            </label>

            <div className={styles.websiteInput}>
              <Link2 size={16} />

              <input
                id="website"
                name="website"
                type="text"
                inputMode="url"
                value={formData.website}
                onChange={handleChange}
                placeholder="Website"
                maxLength={2048}
                disabled={saving || photoLoading}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="bio">
              About
            </label>

            <div className={styles.bioField}>
              <textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                maxLength={150}
                placeholder="About"
                disabled={saving || photoLoading}
              />

              <span className={styles.counter}>
                {formData.bio.length} / 150
              </span>
            </div>
          </div>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className={`${styles.primaryButton} ${styles.saveButton}`}
            disabled={saving || photoLoading}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </form>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handlePhotoChange}
        hidden
      />

      {showPhotoModal && (
        <Modal
          title="Change profile photo"
          onClose={closePhotoModal}
          className={styles.photoModal}
        >
          <div className={styles.photoActions}>
            <button
              type="button"
              className={styles.uploadAction}
              disabled={photoLoading}
              onClick={() => fileInputRef.current?.click()}
            >
              {photoLoading
                ? "Please wait..."
                : "Upload photo"}
            </button>

            {user?.avatar && (
              <button
                type="button"
                className={styles.removeAction}
                disabled={photoLoading}
                onClick={handleRemovePhoto}
              >
                Remove current photo
              </button>
            )}

            <button
              type="button"
              disabled={photoLoading}
              onClick={closePhotoModal}
            >
              Cancel
            </button>
          </div>

          {photoError && (
            <p className={styles.photoError} role="alert">
              {photoError}
            </p>
          )}
        </Modal>
      )}
    </section>
  );
}

export default EditProfile;