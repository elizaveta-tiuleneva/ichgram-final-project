import mongoose, { Schema } from "mongoose";

interface IMessage {
  sender: mongoose.Types.ObjectId;
  recipient: mongoose.Types.ObjectId;
  text: string;
  clientId: string;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    clientId: {
      type: String,
      required: true,
      maxlength: 64,
    },
  },
  {
    timestamps: true,
  }
);

messageSchema.index({
  sender: 1,
  recipient: 1,
  _id: -1,
});

messageSchema.index({
  recipient: 1,
  sender: 1,
  _id: -1,
});

messageSchema.index(
  {
    sender: 1,
    clientId: 1,
  },
  {
    unique: true,
  }
);

export default mongoose.model<IMessage>(
  "Message",
  messageSchema
);