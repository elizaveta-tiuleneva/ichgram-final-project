import { useCallback, useRef, useState } from "react";
import { setPostLike } from "../services/interaction.service.js";

export function usePostLikes(onUpdated) {
  const pending = useRef(new Set());
  const [busyIds, setBusyIds] = useState([]);
  const [likeError, setLikeError] = useState("");

  async function toggleLike(post) {
    const id = post?._id;
    if (!id || pending.current.has(id)) return;
    pending.current.add(id);
    setBusyIds([...pending.current]);
    setLikeError("");
    try {
      const updated = await setPostLike(id, !post.isLiked);
      // A like response includes other counters; only update like fields here.
      onUpdated({ _id: id, likesCount: updated.likesCount, isLiked: updated.isLiked });
    } catch (error) {
      setLikeError(error.response?.data?.message || "Unable to update like.");
    } finally {
      pending.current.delete(id);
      setBusyIds([...pending.current]);
    }
  }

  const clearLikeError = useCallback(() => setLikeError(""), []);
  return { toggleLike, busyIds, likeError, clearLikeError };
}
