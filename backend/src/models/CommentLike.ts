import mongoose, { Schema, type Document } from "mongoose";

interface ICommentLike extends Document {
  post: mongoose.Types.ObjectId;
  comment: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<ICommentLike>({
  post: { type: Schema.Types.ObjectId, ref: "Post", required: true, index: true },
  comment: { type: Schema.Types.ObjectId, ref: "Comment", required: true },
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

schema.index({ comment: 1, user: 1 }, { unique: true });

export default mongoose.model<ICommentLike>("CommentLike", schema);
