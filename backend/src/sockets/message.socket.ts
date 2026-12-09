import type { Server as HttpServer } from "node:http";

import { Server } from "socket.io";
import jwt from "jsonwebtoken";

import { validSession } from "../services/session.service.js";

import {
  MessageError,
  sendMessage,
} from "../services/message.service.js";

const room = (userId: string) =>
  `user:${userId}`;

export function setupMessageSocket(
  server: HttpServer
) {
  const io = new Server(server, {
    cors: {
      origin: "*",
    },

    maxHttpBufferSize: 16384,
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      const secret = process.env.JWT_SECRET;

      if (
        typeof token !== "string" ||
        !secret
      ) {
        throw new Error();
      }

      const decoded = jwt.verify(
        token,
        secret,
        {
          algorithms: ["HS256"],
        }
      );

      if (
        typeof decoded === "string" ||
        typeof decoded.userId !== "string" ||
        !/^[a-f0-9]{24}$/i.test(decoded.userId) ||
        typeof decoded.exp !== "number"
      ) {
        throw new Error();
      }

      const exists = await validSession(decoded.userId, decoded.sessionVersion);

      if (!exists) {
        throw new Error();
      }

      socket.data.userId =
        decoded.userId.toLowerCase();

      socket.data.sessionVersion = decoded.sessionVersion;
      socket.data.expiresAt =
        decoded.exp * 1000;

      next();
    } catch {
      next(new Error("Unauthorized."));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId as string;

    socket.join(room(userId));

    const timer = setInterval(async () => {
      try {
        if (Date.now() >= socket.data.expiresAt ||
            !(await validSession(userId, socket.data.sessionVersion))) {
          socket.disconnect(true);
        }
      } catch {
        socket.disconnect(true);
      }
    }, 10000);

    socket.on("disconnect", () => {
      clearInterval(timer);
    });

    let sending = false;

    socket.on(
      "message:send",
      async (
        data: unknown,
        ack: unknown
      ) => {
        if (typeof ack !== "function") {
          return;
        }

        if (
          Date.now() >= socket.data.expiresAt
        ) {
          ack({
            ok: false,
            message:
              "Session expired. Please log in again.",
          });

          socket.disconnect(true);

          return;
        }

        if (sending) {
          ack({
            ok: false,
            message:
              "Please wait before sending another message.",
          });

          return;
        }

        sending = true;

        try {
          if (!(await validSession(userId, socket.data.sessionVersion))) {
            ack({ ok: false, message: "Session expired. Please log in again." });
            socket.disconnect(true);
            return;
          }
          const message = await sendMessage(
            userId,
            data
          );

          io.to(room(userId))
            .to(room(String(message.recipient)))
            .emit("message:new", message);

          ack({
            ok: true,
            data: message,
          });
        } catch (error) {
          if (!(error instanceof MessageError)) {
            console.error("Message error:", error);
          }

          ack({
            ok: false,

            message:
              error instanceof MessageError
                ? error.message
                : "Unable to send message.",
          });
        } finally {
          sending = false;
        }
      }
    );
  });

  return io;
}