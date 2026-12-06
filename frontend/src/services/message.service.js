import axios from "axios";
import { io } from "socket.io-client";

const baseURL = import.meta.env.VITE_API_URL || "/api";

const messagesApi = axios.create({
  baseURL,
});

function options(token, signal, params) {
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },

    signal,
    params,
  };
}

export async function getConversations(
  token,
  signal
) {
  const { data } = await messagesApi.get(
    "/messages",
    options(token, signal)
  );

  return data;
}

export async function getConversation(
  peerId,
  token,
  signal,
  before
) {
  const { data } = await messagesApi.get(
    `/messages/${peerId}`,

    options(
      token,
      signal,
      before
        ? { before }
        : undefined
    )
  );

  return data;
}

export function createMessageSocket(token) {
  const origin = new URL(
    baseURL,
    window.location.origin
  ).origin;

  return io(origin, {
    auth: {
      token,
    },

    autoConnect: false,
  });
}

export function createMessageId() {
  return Array.from(
    crypto.getRandomValues(
      new Uint8Array(16)
    ),

    (byte) => byte
      .toString(16)
      .padStart(2, "0")
  ).join("");
}