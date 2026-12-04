import mongoose, { Schema, type Document } from "mongoose";

export interface IPost extends Document {
  author: mongoose.Types.ObjectId;
  image: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const postSchema = new Schema<IPost>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    image: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 2200,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ createdAt: -1 });

export default mongoose.model<IPost>("Post", postSchema);