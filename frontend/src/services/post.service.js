import api from "./api.js";

// Создание публикации
export async function createPost(file, description = "") {
  const formData = new FormData();

  formData.append("image", file);
  formData.append("description", description);

  const response = await api.post("/posts", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}

// Получение главной ленты
export async function getFeedPosts() {
  const response = await api.get("/posts");

  return response.data;
}

// Получение публикаций пользователя
export async function getUserPosts(userId) {
  const response = await api.get(`/posts/user/${userId}`);

  return response.data;
}

// Получение отдельной публикации
export async function getPostById(postId) {
  const response = await api.get(`/posts/${postId}`);

  return response.data;
}

// Редактирование публикации
export async function updatePost(postId, description) {
  const response = await api.patch(`/posts/${postId}`, {
    description,
  });

  return response.data;
}

// Удаление публикации
export async function deletePost(postId) {
  const response = await api.delete(`/posts/${postId}`);

  return response.data;
}