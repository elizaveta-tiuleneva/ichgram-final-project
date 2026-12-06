import api from "./api.js";

export async function getNotifications(signal) {
  const response = await api.get("/notifications", { signal });
  return response.data;
}
