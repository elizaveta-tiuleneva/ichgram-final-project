import express from "express";
import { createServer } from "node:http";
import cors from "cors";
import dotenv from "dotenv";

import { connectDB } from "./config/database.js";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import postRoutes from "./routes/post.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import messageRoutes from "./routes/message.routes.js";

import { setupMessageSocket } from "./sockets/message.socket.js";

dotenv.config();

const app = express();

if (process.env.TRUST_PROXY === "1") {
  app.set("trust proxy", 1);
}

const server = createServer(app);

setupMessageSocket(server);

const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/messages", messageRoutes);

app.get("/", (_req, res) => {
  res.json({
    message: "Welcome to ICHgram API",
  });
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "ICHgram server is running",
  });
});

const startServer = async (): Promise<void> => {
  await connectDB();

  server.listen(PORT, () => {
    console.log(
      `ICHgram API running on http://localhost:${PORT}`
    );
  });
};

startServer();