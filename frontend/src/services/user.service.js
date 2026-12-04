import api from "./api.js";

export async function getUserProfile(userId) {
  const response = await api.get(`/users/${userId}`);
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