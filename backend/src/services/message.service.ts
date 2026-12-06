import mongoose from "mongoose";

import Message from "../models/Message.js";
import User from "../models/User.js";

import { getImageUrl } from "./s3.service.js";

export class MessageError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

function objectId(value: unknown) {
  if (
    typeof value !== "string" ||
    !/^[a-f0-9]{24}$/i.test(value)
  ) {
    throw new MessageError(
      400,
      "Invalid user or message ID."
    );
  }

  return new mongoose.Types.ObjectId(value);
}

async function getPeer(
  me: string,
  peerId: unknown
) {
  const id = objectId(peerId);

  if (id.equals(objectId(me))) {
    throw new MessageError(
      400,
      "You cannot message yourself."
    );
  }

  const peer = await User.findById(id)
    .select("username fullName avatar")
    .lean();

  if (!peer) {
    throw new MessageError(
      404,
      "User not found."
    );
  }

  return peer;
}

export async function getConversations(
  userId: string
) {
  const me = objectId(userId);

  const groups = await Message.aggregate<{
    _id: mongoose.Types.ObjectId;

    lastMessage: {
      _id: mongoose.Types.ObjectId;
      sender: mongoose.Types.ObjectId;
      recipient: mongoose.Types.ObjectId;
      text: string;
      createdAt: Date;
    };
  }>([
    {
      $match: {
        $or: [
          { sender: me },
          { recipient: me },
        ],
      },
    },

    {
      $sort: {
        _id: -1,
      },
    },

    {
      $group: {
        _id: {
          $cond: [
            { $eq: ["$sender", me] },
            "$recipient",
            "$sender",
          ],
        },

        lastMessage: {
          $first: "$$ROOT",
        },
      },
    },

    {
      $sort: {
        "lastMessage._id": -1,
      },
    },
  ]);

  const peers = await User.find({
    _id: {
      $in: groups.map((group) => group._id),
    },
  })
    .select("username fullName avatar")
    .lean();

  const byId = new Map(
    peers.map((peer) => [
      String(peer._id),
      peer,
    ])
  );

  const conversations = await Promise.all(
    groups.map(async (group) => {
      const peer = byId.get(String(group._id));

      if (!peer) return null;

      return {
        peer: {
          ...peer,
          avatar: await getImageUrl(peer.avatar),
        },

        lastMessage: group.lastMessage,
      };
    })
  );

  return conversations.filter(
    (item) => item !== null
  );
}

export async function getConversation(
  userId: string,
  peerId: unknown,
  before?: unknown
) {
  const sender = objectId(userId);

  const peer = await getPeer(userId, peerId);

  const recipient = peer._id;

  const messages = await Message.find({
    $or: [
      {
        sender,
        recipient,
      },

      {
        sender: recipient,
        recipient: sender,
      },
    ],

    ...(before !== undefined
      ? {
          _id: {
            $lt: objectId(before),
          },
        }
      : {}),
  })
    .sort({ _id: -1 })
    .limit(101)
    .lean();

  return {
    peer: {
      ...peer,
      avatar: await getImageUrl(peer.avatar),
    },

    messages: messages
      .slice(0, 100)
      .reverse(),

    hasMore: messages.length > 100,
  };
}

export async function sendMessage(
  userId: string,
  data: unknown
) {
  if (!data || typeof data !== "object") {
    throw new MessageError(
      400,
      "Invalid message."
    );
  }

  const {
    recipientId,
    text,
    clientId,
  } = data as Record<string, unknown>;

  if (
    typeof text !== "string" ||
    !text.trim() ||
    text.trim().length > 2000
  ) {
    throw new MessageError(
      400,
      "Message must contain 1–2000 characters."
    );
  }

  if (
    typeof clientId !== "string" ||
    !/^[a-f0-9]{32}$/.test(clientId)
  ) {
    throw new MessageError(
      400,
      "Invalid message identifier."
    );
  }

  const peer = await getPeer(
    userId,
    recipientId
  );

  const sender = objectId(userId);

  await Message.init();

  let message;

  try {
    message = await Message.findOneAndUpdate(
      {
        sender,
        clientId,
      },

      {
        $setOnInsert: {
          sender,
          recipient: peer._id,
          text: text.trim(),
          clientId,
        },
      },

      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      }
    ).lean();
  } catch (error) {
    if (
      !(
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      )
    ) {
      throw error;
    }

    message = await Message.findOne({
      sender,
      clientId,
    }).lean();
  }

  if (!message) {
    throw new Error("Message was not saved.");
  }

  if (
    !message.recipient.equals(peer._id) ||
    message.text !== text.trim()
  ) {
    throw new MessageError(
      409,
      "This message identifier is already in use."
    );
  }

  return message;
}