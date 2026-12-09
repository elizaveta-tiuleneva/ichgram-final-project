import type { Request, Response } from "express";
import { randomBytes, createHash } from "node:crypto";
import bcrypt from "bcrypt";
import nodemailer from "nodemailer";
import User from "../models/User.js";

const hash = (token: string) => createHash("sha256").update(token).digest("hex");
const genericMessage = "If an account exists, a password reset link will be sent to its email.";

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const identifier = req.body?.identifier;
  if (typeof identifier !== "string" || !identifier.trim() || identifier.length > 254) {
    res.status(400).json({ message: "Enter a valid email or username." });
    return;
  }
  const host = process.env.SMTP_HOST;
  const from = process.env.SMTP_FROM;
  const requestedOrigin = process.env.FRONTEND_URL;
  if (!host || !from || !requestedOrigin) {
    res.status(503).json({ message: "Password reset is temporarily unavailable." });
    return;
  }
  try {
    const url = new URL("/reset-password", requestedOrigin);
    const value = identifier.trim().toLowerCase();
    const user = await User.findOne({ $or: [{ email: value }, { username: value }] })
      .select("email +resetPasswordExpires");
    // Limit repeated delivery to the same account for one minute.
    if (user && (!user.resetPasswordExpires ||
        user.resetPasswordExpires.getTime() < Date.now() + 29 * 60 * 1000)) {
      const token = randomBytes(32).toString("hex");
      const tokenHash = hash(token);
      const now = new Date();
      const reserved = await User.updateOne({
        _id: user._id,
        $or: [
          { resetPasswordExpires: { $exists: false } },
          { resetPasswordExpires: { $lt: new Date(now.getTime() + 29 * 60 * 1000) } },
        ],
      }, {
        $set: {
          resetPasswordHash: tokenHash,
          resetPasswordExpires: new Date(now.getTime() + 30 * 60 * 1000),
        },
      });
      if (reserved.modifiedCount === 1) {
        url.hash = new URLSearchParams({ token }).toString();
        const mailer = nodemailer.createTransport({
          host,
          port: Number(process.env.SMTP_PORT || 587),
          secure: process.env.SMTP_SECURE === "true",
          auth: process.env.SMTP_USER ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          } : undefined,
          connectionTimeout: 10000,
          socketTimeout: 15000,
        });
        try {
          await mailer.sendMail({
            from,
            to: user.email,
            subject: "Reset your ICHgram password",
            text: `Open this link to set a new password within 30 minutes:\n${url.href}\n\nIf you did not request this, ignore this email.`,
          });
        } catch {
          await User.updateOne({ _id: user._id, resetPasswordHash: tokenHash }, {
            $unset: { resetPasswordHash: 1, resetPasswordExpires: 1 },
          });
          console.error("Password reset email delivery failed.");
        }
      }
    }
    res.json({ message: genericMessage });
  } catch {
    console.error("Password reset request failed.");
    res.status(500).json({ message: "Unable to process the request." });
  }
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const { token, password } = req.body ?? {};
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token) ||
      typeof password !== "string" || password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72) {
    res.status(400).json({ message: "Invalid link or password. Use at least 8 characters (max 72 bytes)." });
    return;
  }
  try {
    const filter = { resetPasswordHash: hash(token), resetPasswordExpires: { $gt: new Date() } };
    if (!(await User.exists(filter))) {
      res.status(400).json({ message: "This reset link is invalid or expired." });
      return;
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await User.updateOne(
      { ...filter, resetPasswordExpires: { $gt: new Date() } },
      {
        $set: { password: passwordHash },
        $unset: { resetPasswordHash: 1, resetPasswordExpires: 1 },
        $inc: { sessionVersion: 1 },
      },
    );
    if (!result.modifiedCount) {
      res.status(400).json({ message: "This reset link is invalid or expired." });
      return;
    }
    res.json({ message: "Password changed. You can now log in." });
  } catch {
    console.error("Password reset failed.");
    res.status(500).json({ message: "Unable to reset password." });
  }
}