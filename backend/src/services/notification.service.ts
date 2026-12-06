import mongoose from "mongoose";
import Notification, { type NotificationType } from "../models/Notification.js";
import { getImageUrl } from "./s3.service.js";

interface NotificationData {
  key: string;
  recipient: string;
  actor: string;
  type: NotificationType;
  post?: string;
  comment?: string;
}

interface Actor {
  _id: mongoose.Types.ObjectId;
  username: string;
  avatar: string;
}

interface Preview {
  _id: mongoose.Types.ObjectId;
  image: string;
}

export async function addNotification(data: NotificationData) {
  if (data.actor === data.recipient) return;
  await Notification.init();
  try {
    await Notification.updateOne(
      { key: data.key },
      { $setOnInsert: { ...data, createdAt: new Date(), updatedAt: new Date() } },
      { upsert: true, timestamps: false, setDefaultsOnInsert: true },
    );
  } catch (error) {
    if (!(typeof error === "object" && error !== null && "code" in error && error.code === 11000)) throw error;
  }
}

export async function removeNotification(key: string) {
  await Notification.deleteOne({ key });
}

export async function getNotifications(userId: string) {
  const entries = await Notification.find({ recipient: userId })
    .sort({ createdAt: -1, _id: -1 })
    .limit(100)
    .populate<{ actor: Actor | null }>("actor", "username avatar")
    .populate<{ post: Preview | null }>("post", "image")
    .lean();

  return Promise.all(entries.filter((entry) =>
    entry.actor && (entry.type === "follow" || entry.post)
  ).map(async (entry) => ({
    _id: entry._id,
    type: entry.type,
    createdAt: entry.createdAt,
    actor: entry.actor ? { ...entry.actor, avatar: await getImageUrl(entry.actor.avatar) } : null,
    post: entry.post ? { _id: entry.post._id, image: await getImageUrl(entry.post.image) } : null,
  })));
}
