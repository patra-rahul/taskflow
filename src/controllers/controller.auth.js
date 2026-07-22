import prisma from "../../database/db.config.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import cookie from 'cookie-parser'

export async function register(req, res) {
  const { username, first_name, last_name, email, password } = req.body;

  if (!username && !email) {
    return res.status(400).json({
      message: "Username and Email are required",
    });
  }

  const isRegisteredAlready = await prisma.user.findFirst({
    where: {
      OR: [{ username }, { email }],
    },
  });

  if (isRegisteredAlready) {
    return res.status(401).json({
      message: "User already exists",
    });
  }

  // hash the password for security and then store it in database
  const hashedPassword = crypto
    .createHash("sha256")
    .update(password)
    .digest("hex");

  const registerUser = await prisma.user.create({
    data: {
      username,
      first_name,
      last_name,
      email,
      password: hashedPassword,
    },
  });

  // create a refresh token with 7 days of validity
  const refreshToken = jwt.sign({ id: registerUser.id }, config.JWT_SECRET, {
    expiresIn: "7d",
  });

  // hash the refresh token for security
  const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

  // store refresh token in cookie
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7days
  })
  
  return res.status(200).json({
    message: "User Registered Successfully",
    user: registerUser,
  });
}
