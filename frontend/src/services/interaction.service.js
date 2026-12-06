import api from "./api.js";

export async function setPostLike(postId, liked) {
  const path = `/posts/${postId}/like`;
  const response = liked ? await api.post(path) : await api.delete(path);
  return response.data;
}

export async function getPostLikes(postId) {
  const response = await api.get(`/posts/${postId}/likes`);
  return response.data;
}

export async function getPostComments(postId, signal) {
  const response = await api.get(`/posts/${postId}/comments`, { signal });
  return response.data;
}

export async function addPostComment(postId, text) {
  const response = await api.post(`/posts/${postId}/comments`, { text });
  return response.data;
}

export async function deletePostComment(postId, commentId) {
  const response = await api.delete(`/posts/${postId}/comments/${commentId}`);
  return response.data;
}

export async function setCommentLike(postId, commentId, liked) {
  const path = `/posts/${postId}/comments/${commentId}/like`;
  const response = liked ? await api.post(path) : await api.delete(path);
  return response.data;
}
