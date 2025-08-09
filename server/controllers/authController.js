// server/controllers/authController.js
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

/** Generate access & refresh tokens */
const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "15m" });
  const refreshToken = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" });
  return { accessToken, refreshToken };
};

/** Cookie options helper - set secure only in production */
const getRefreshCookieOptions = () => {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd, // false in development (localhost)
    sameSite: isProd ? "None" : "Strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
};

/** REGISTER */
export const register = async (req, res) => {
  try {
    const { name, phone, password } = req.body;
    if (!name || !phone || !password) {
      return res.status(400).json({ error: "Name, phone, and password are required" });
    }
    const existingUser = await User.findOne({ phone });
    if (existingUser) return res.status(400).json({ error: "Phone already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const newUser = await User.create({ name, phone, password: hashed });

    return res.status(201).json({
      message: "Registered successfully",
      user: { id: newUser._id, name: newUser.name, phone: newUser.phone },
    });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ error: "Server error during registration" });
  }
};

/** LOGIN */
export const login = async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) return res.status(400).json({ error: "Phone and password required" });

    const user = await User.findOne({ phone });
    if (!user) return res.status(404).json({ error: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: "Invalid password" });

    const tokens = generateTokens(user._id);

    // Save refresh token in DB
    user.refreshToken = tokens.refreshToken;
    await user.save();

    // Set httpOnly refresh cookie (development-friendly)
    res.cookie("refreshToken", tokens.refreshToken, getRefreshCookieOptions());

    // Frontend should store accessToken (localStorage) and user object
    return res.json({
      message: "Login successful",
      accessToken: tokens.accessToken,
      user: { id: user._id, name: user.name, phone: user.phone },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Server error during login" });
  }
};

/** REFRESH ACCESS TOKEN */
export const refreshAccessToken = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return res.status(401).json({ error: "Missing refresh token" });

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch {
      return res.status(403).json({ error: "Invalid refresh token" });
    }

    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== token) {
      return res.status(403).json({ error: "Invalid refresh token" });
    }

    const newAccess = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "15m" });
    return res.json({ accessToken: newAccess });
  } catch (err) {
    console.error("Refresh error:", err);
    return res.status(500).json({ error: "Failed to refresh access token" });
  }
};

/** LOGOUT */
export const logout = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        await User.findByIdAndUpdate(decoded.id, { refreshToken: null });
      } catch {}
    }

    // Clear cookie (match sameSite/secure used when setting it)
    res.clearCookie("refreshToken", {
      path: "/",
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Strict",
      secure: process.env.NODE_ENV === "production",
    });

    return res.json({ message: "Logged out successfully" });
  } catch (err) {
    console.error("Logout error:", err);
    return res.status(500).json({ error: "Server error during logout" });
  }
};
