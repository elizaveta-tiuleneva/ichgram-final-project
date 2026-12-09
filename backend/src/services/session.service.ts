import User from "../models/User.js";

export async function validSession(userId: string, version: unknown) {
  if (!/^[a-f0-9]{24}$/i.test(userId)) return false;
  const tokenVersion = version === undefined ? 0 : version;
  if (typeof tokenVersion !== "number" || !Number.isSafeInteger(tokenVersion)) return false;
  const user = await User.findById(userId).select("+sessionVersion").lean();
  return Boolean(user && (user.sessionVersion ?? 0) === tokenVersion);
}