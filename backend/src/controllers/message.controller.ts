import type { Response } from "express";

import type { AuthRequest } from "../middleware/auth.middleware.js";

import {
  getConversations,
  getConversation,
  MessageError,
} from "../services/message.service.js";

function respondError(
  res: Response,
  error: unknown
) {
  if (error instanceof MessageError) {
    res.status(error.status).json({
      message: error.message,
    });

    return;
  }

  console.error("Messages API error:", error);

  res.status(500).json({
    message: "Unable to load messages.",
  });
}

export async function listConversations(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.userId) {
      res.status(401).json({
        message: "Unauthorized.",
      });

      return;
    }

    const conversations = await getConversations(
      req.userId
    );

    res.json(conversations);
  } catch (error) {
    respondError(res, error);
  }
}

export async function conversation(
  req: AuthRequest,
  res: Response
) {
  try {
    if (!req.userId) {
      res.status(401).json({
        message: "Unauthorized.",
      });

      return;
    }

    const data = await getConversation(
      req.userId,
      req.params.userId,
      req.query.before
    );

    res.json(data);
  } catch (error) {
    respondError(res, error);
  }
}