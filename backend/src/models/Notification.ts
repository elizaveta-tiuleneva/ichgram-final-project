import mongoose, { Schema, type Document } from "mongoose";

export type NotificationType = "like" | "comment" | "commentLike" | "follow" | "newPost";

interface INotification extends Document {
  key: string;
  recipient: mongoose.Types.ObjectId;
  actor: mongoose.Types.ObjectId;
  type: NotificationType;
  post?: mongoose.Types.ObjectId;
  comment?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<INotification>({
  key: { type: String, required: true, unique: true },
  recipient: { type: Schema.Types.ObjectId, ref: "User", required: true },
  actor: { type: Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, enum: ["like", "comment", "commentLike", "follow", "newPost"], required: true },
  post: { type: Schema.Types.ObjectId, ref: "Post", index: true },
  comment: { type: Schema.Types.ObjectId, ref: "Comment", index: true },
}, { timestamps: true });

schema.index({ recipient: 1, createdAt: -1 });

export default mongoose.model<INotification>("Notification", schema);