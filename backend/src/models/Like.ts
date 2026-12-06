import mongoose, { Schema, type Document } from "mongoose";

export interface ILike extends Document {
  post: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const likeSchema = new Schema<ILike>(
  {
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

// Один пользователь может поставить только один лайк публикации.
likeSchema.index({ post: 1, user: 1 }, { unique: true });

export default mongoose.model<ILike>("Like", likeSchema);
