import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { setFollow } from "../services/follow.service.js";

async function change(req: AuthRequest, res: Response, following: boolean): Promise<void> {
  if (!req.userId) { res.status(401).json({ message: "Unauthorized" }); return; }
  if (typeof req.params.id !== "string") { res.status(400).json({ message: "Invalid user ID" }); return; }
  try {
    res.json(await setFollow(req.userId, req.params.id, following));
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "Invalid user ID" || message === "Cannot follow yourself") {
      res.status(400).json({ message });
    } else if (message === "User not found") {
      res.status(404).json({ message });
    } else {
      console.error("Follow error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  }
}
export const follow = (req: AuthRequest, res: Response) => change(req, res, true);
export const unfollow = (req: AuthRequest, res: Response) => change(req, res, false);
