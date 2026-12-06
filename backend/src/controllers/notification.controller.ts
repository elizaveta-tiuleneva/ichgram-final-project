import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { getNotifications } from "../services/notification.service.js";

export async function getMine(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ message: "Unauthorized." });
      return;
    }
    res.json(await getNotifications(req.userId));
  } catch (error) {
    console.error("Notification error:", error);
    res.status(500).json({ message: "Unable to load notifications." });
  }
}
