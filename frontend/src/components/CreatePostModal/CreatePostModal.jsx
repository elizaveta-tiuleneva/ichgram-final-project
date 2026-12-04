import { useEffect, useRef, useState } from "react";

import { useAuth } from "../../hooks/useAuth.js";
import { createPost } from "../../services/post.service.js";

import Modal from "../Modal/Modal.jsx";
import Avatar from "../Avatar/Avatar.jsx";

import uploadIcon from "../../assets/icons/upload.svg";
import emojiIcon from "../../assets/icons/emoji.svg";

import styles from "./CreatePostModal.module.scss";

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const maxImageSize = 5 * 1024 * 1024;
const maxDescriptionLength = 2200;

const emojis = [
  "😀", "😂", "😊", "😍",
  "🥰", "😎", "🤔", "😢",
  "❤️", "🔥", "👍", "👏",
  "🎉", "✨", "🙌", "💯",
];

function CreatePostModal({ onClose, onCreated }) {
  const { user } = useAuth();

  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);

  useEffect(() => {
    if (!previewUrl) {
      return;
    }

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function selectFile(selectedFile) {
    if (!selectedFile || loading) {
      return;
    }

    setError("");

    if (!allowedImageTypes.includes(selectedFile.type)) {
      setError("Only JPEG, PNG and WebP images are allowed.");
      return;
    }

    if (selectedFile.size > maxImageSize) {
      setError("Image must not exceed 5 MB.");
      return;
    }

    const url = URL.createObjectURL(selectedFile);

    setFile(selectedFile);
    setPreviewUrl(url);
  }

  function handleFileChange(event) {
    selectFile(event.target.files?.[0]);

    event.target.value = "";
  }

  function handleDragOver(event) {
    event.preventDefault();

    if (!loading) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(event) {
    event.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);

    if (!loading) {
      selectFile(event.dataTransfer.files?.[0]);
    }
  }

  function handleClose() {
    if (!loading) {
      onClose();
    }
  }

  function insertEmoji(emoji) {
    if (loading) {
      return;
    }

    const textarea = textareaRef.current;

    const start =
      textarea?.selectionStart ?? description.length;

    const end =
      textarea?.selectionEnd ?? description.length;

    const nextDescription =
      description.slice(0, start) +
      emoji +
      description.slice(end);

    if (nextDescription.length > maxDescriptionLength) {
      return;
    }

    setDescription(nextDescription);
    setShowEmojis(false);

    requestAnimationFrame(() => {
      textarea?.focus();

      textarea?.setSelectionRange(
        start + emoji.length,
        start + emoji.length
      );
    });
  }

  async function handleShare() {
    if (loading) {
      return;
    }

    if (!file) {
      setError("Please select an image.");
      return;
    }

    setError("");
    setShowEmojis(false);
    setLoading(true);

    let post;

    try {
      post = await createPost(
        file,
        description.trim()
      );
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to create post. Please try again."
      );

      setLoading(false);
      return;
    }

    setLoading(false);
    onCreated?.(post);
    onClose();
  }

  return (
    <Modal
      title="Create new post"
      onClose={handleClose}
      className={styles.modal}
      headerClassName={styles.header}
      contentClassName={styles.content}
      overlayVariant="post"
      showCloseButton={false}
      headerAction={
        <button
          type="button"
          className={styles.shareButton}
          onClick={handleShare}
          disabled={loading}
        >
          {loading ? "Sharing..." : "Share"}
        </button>
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        disabled={loading}
        hidden
      />

      <div className={styles.editor}>
        <button
          type="button"
          className={`${styles.uploadArea} ${
            isDragging ? styles.dragging : ""
          }`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          disabled={loading}
          aria-label={
            file ? "Replace image" : "Upload image"
          }
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Publication preview"
              className={styles.preview}
            />
          ) : (
            <img
              src={uploadIcon}
              alt=""
              className={styles.uploadIcon}
            />
          )}
        </button>

        <div className={styles.form}>
          <div className={styles.author}>
            <Avatar
              src={user?.avatar}
              alt=""
              size={28}
            />

            <span>{user?.username}</span>
          </div>

          <textarea
            ref={textareaRef}
            className={styles.description}
            aria-label="Publication description"
            value={description}
            maxLength={maxDescriptionLength}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            disabled={loading}
          />

          <div className={styles.counter}>
            {description.length}/2 200
          </div>

          <div className={styles.emojiToolbar}>
            <button
              type="button"
              className={styles.emojiButton}
              aria-label="Add emoji"
              aria-expanded={showEmojis}
              onClick={() =>
                setShowEmojis((previous) => !previous)
              }
              disabled={loading}
            >
              <img
                src={emojiIcon}
                alt=""
                className={styles.emojiIcon}
              />
            </button>

            {showEmojis && (
              <div className={styles.emojiPicker}>
                {emojis.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => insertEmoji(emoji)}
                    aria-label={`Insert ${emoji}`}
                    disabled={loading}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}

export default CreatePostModal;