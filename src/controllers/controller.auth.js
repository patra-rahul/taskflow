import prisma from "../../database/db.config.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import cookie from "cookie-parser";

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
  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  // store refresh token in cookie
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7days
  });

  const session = await prisma.session.create({
    data: {
      userId: registerUser.id,
      refreshTokenHash: refreshTokenHash,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    },
  });

  const accessToken = jwt.sign(
    {
      id: registerUser.id,
      sessionId: session.id,
    },
    config.JWT_SECRET,
    {
      expiresIn: "15m",
    },
  );
  // return res.status(200).json({
  //   message: "User Registered Successfully",
  //   user: registerUser,
  //   accessToken: accessToken,
  // });

  res.redirect("/dashboard");
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await prisma.user.findFirst({
    where: {
      email: email,
    },
  });

  if (!user) {
    return res.status(404);
  }

  const hashedPassword = crypto
    .createHash("sha256")
    .update(password)
    .digest("hex");

  const isPasswordValid = hashedPassword == user.password;
  if (!isPasswordValid) {
    return res.status(401).json({
      message: "Invalid password",
    });
  }

  const refreshToken = jwt.sign(
    {
      id: user.id,
    },
    config.JWT_SECRET,
    { expiresIn: "7d" },
  );

  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const session = await prisma.session.create({
    data: {
      userId: Number(user.id),
      refreshTokenHash: refreshTokenHash,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    },
  });

  const accessToken = jwt.sign(
    {
      id: user.id,
      sessionId: session.id,
    },
    config.JWT_SECRET,
    {
      expiresIn: "15m",
    },
  );

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 15 * 60 * 1000, // 15m
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, //7d
  });

  // res.status(200).json({
  //   message: "User logged in successfully",
  //   username: user.username,
  //   email: user.email,
  //   accessToken: accessToken,
  // });

  res.redirect("/dashboard");
}

export async function refresh(req, res) {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(409).json({
      msg: "Refresh Token not found",
    });
  }

  const decodeRefreshToken = jwt.verify(refreshToken, config.JWT_SECRET);

  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const session = await prisma.session.findFirst({
    where: {
      refreshTokenHash,
      revoked: false,
    },
  });

  if (!session) {
    return res.status(400).json({
      msg: "Invalid refresh token",
    });
  }

  const accessToken = jwt.sign(
    {
      id: decodeRefreshToken.id,
    },
    config.JWT_SECRET,
    {
      expiresIn: "15m",
    },
  );

  const newRefreshToken = jwt.sign(
    {
      id: decodeRefreshToken.id,
    },
    config.JWT_SECRET,
    {
      expiresIn: "7d",
    },
  );

  const newRefreshTokenHash = crypto
    .createHash("sha256")
    .update(newRefreshToken)
    .digest("hex");

  await prisma.session.update({
    where: {
      id: session.id,
    },
    data: {
      refreshTokenHash: newRefreshTokenHash,
    },
  });

  res.cookie("refreshToken", newRefreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(200).json({
    msg: "Access Token refreshed successfully",
    accessToken: accessToken,
  });
}

export async function logout(req, res) {
  const refreshToken = req.cookies.refreshToken;
  const accessToken = req.cookies.accessToken;
  if (!refreshToken || !accessToken) {
    return res.status(400).json({
      msg: "Refresh token or Access Token not found",
    });
  }

  const refreshTokenHash = crypto
    .createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const session = await prisma.session.findFirst({
    where: {
      refreshTokenHash,
      revoked: false,
    },
  });

  if (!session) {
    return res.status(400).json({
      msg: "Session not found",
    });
  }

  await prisma.session.update({
    where: {
      id: session.id,
      refreshTokenHash,
      revoked: false,
    },
    data: {
      revoked: true,
    },
  });

  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  res.status(200).json({
    msg: "Logged out successfully",
  });
}

/**
 * MIDDLEWARES --------------->
 */

export async function authenticate(req, res, next) {
  try {
    const accessToken = req.cookies.accessToken;
    if (!accessToken) {
      return res.status(401).json({
        message: "You're unauthorized to do that",
      });
    }
    const decodeAccessToken = jwt.verify(accessToken, config.JWT_SECRET);

    const session = await prisma.session.findFirst({
      where: {
        id: decodeAccessToken.sessionId,
        userId: decodeAccessToken.id,
      },
    });

    if (!session) {
      return res.status(401).json({
        msg: "Session not found - please login again",
      });
    }

    if (session.revoked === true) {
      return res.status(401).json({
        msg: "You're logged out and unauthorized to create a todo item",
      });
    }

    req.user = decodeAccessToken;
    next();
  } catch (error) {
    return res.status(401).json({
      msg: "Access Token expired or invalid",
      error: error,
    });
  }
}
