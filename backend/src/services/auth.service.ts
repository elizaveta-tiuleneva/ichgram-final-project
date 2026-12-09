import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import User from "../models/User.js";
import { getImageUrl } from "./s3.service.js";

interface RegisterData {
  username: string;
  fullName: string;
  email: string;
  password: string;
}

interface LoginData {
  identifier: string;
  password: string;
}

const generateToken = (userId: string, sessionVersion = 0): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not defined");
  }

  const expiresIn = (
    process.env.JWT_EXPIRES_IN || "7d"
  ) as SignOptions["expiresIn"];

  return jwt.sign({ userId, sessionVersion }, secret, { expiresIn });
};

// Регистрация пользователя
export const registerUser = async (data: RegisterData) => {
  const username = data.username.trim().toLowerCase();
  const email = data.email.trim().toLowerCase();
  const fullName = data.fullName.trim();

  const existingEmail = await User.findOne({ email });

  if (existingEmail) {
    throw new Error("This email is already registered.");
  }

  const existingUsername = await User.findOne({ username });

  if (existingUsername) {
    throw new Error("This username is already taken.");
  }

  const hashedPassword = await bcrypt.hash(data.password, 12);

  const user = await User.create({
    username,
    fullName,
    email,
    password: hashedPassword,
  });

  const token = generateToken(String(user._id), user.sessionVersion ?? 0);

  return {
    token,
    user: {
      id: user._id,
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      avatar: await getImageUrl(user.avatar),
    },
  };
};

// Авторизация пользователя
export const loginUser = async (data: LoginData) => {
  const identifier = data.identifier.trim().toLowerCase();

  const user = await User.findOne({
    $or: [
      { email: identifier },
      { username: identifier },
    ],
  }).select("+password +sessionVersion");

  if (!user) {
    throw new Error("Invalid username, email or password");
  }

  const isPasswordValid = await bcrypt.compare(
    data.password,
    user.password,
  );

  if (!isPasswordValid) {
    throw new Error("Invalid username, email or password");
  }

  const token = generateToken(String(user._id), user.sessionVersion ?? 0);

  return {
    token,
    user: {
      id: user._id,
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      avatar: await getImageUrl(user.avatar),
    },
  };
};