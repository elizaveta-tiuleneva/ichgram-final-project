import api from "./api.js";

export async function getUserProfile(userId, signal) {
  const response = await api.get(`/users/${userId}`, { signal });
  return response.data;
}

export async function updateUserProfile(userData) {
  const response = await api.patch("/users/me", userData);
  return response.data;
}

export async function uploadUserAvatar(file) {
  const formData = new FormData();

  formData.append("image", file);

  const response = await api.post(
    "/users/me/avatar",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
}

export async function deleteUserAvatar() {
  const response = await api.delete("/users/me/avatar");
  return response.data;
}
export async function searchUsers(query, signal) {
  const response = await api.get("/users/search", { params: { q: query }, signal });
  return response.data;
}
export async function setUserFollow(userId, following) {
  const path = `/users/${userId}/follow`;
  const response = following ? await api.put(path) : await api.delete(path);
  return response.data;
}

export async function getConnections(userId, kind, signal) {
  const response = await api.get(`/users/${userId}/${kind}`, { signal });
  return response.data;
}