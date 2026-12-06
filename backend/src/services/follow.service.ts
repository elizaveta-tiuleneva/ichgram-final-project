import mongoose from "mongoose";
import User from "../models/User.js";
import { addNotification, removeNotification } from "./notification.service.js";

export async function setFollow(actorId: string, targetId: string, following: boolean) {
  if (!mongoose.isObjectIdOrHexString(actorId) || !mongoose.isObjectIdOrHexString(targetId)) {
    throw new Error("Invalid user ID");
  }
  actorId = new mongoose.Types.ObjectId(actorId).toHexString();
  targetId = new mongoose.Types.ObjectId(targetId).toHexString();
  if (actorId === targetId) throw new Error("Cannot follow yourself");
  const [actor, target] = await Promise.all([
    User.exists({ _id: actorId }), User.exists({ _id: targetId }),
  ]);
  if (!actor || !target) throw new Error("User not found");
  const operation = following ? "$addToSet" : "$pull";
  await User.updateOne({ _id: actorId }, { [operation]: { following: targetId } });
  const updated = await User.findByIdAndUpdate(targetId,
    { [operation]: { followers: actorId } }, { new: true }).select("followers").lean();
  if (!updated) throw new Error("User not found");
  const isFollowing = (updated.followers || []).some((id) => String(id) === actorId);
  const key = `follow:${actorId}:${targetId}`;
  if (isFollowing) {
    await addNotification({ key, actor: actorId, recipient: targetId, type: "follow" });
  } else {
    await removeNotification(key);
  }
  return { userId: targetId, isFollowing, followersCount: (updated.followers || []).length };
}
