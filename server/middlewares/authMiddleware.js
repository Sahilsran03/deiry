// server/middlewares/authMiddleware.js
import jwt from "jsonwebtoken";

/**
 * Verify access token middleware.
 * Expect header: Authorization: Bearer <accessToken>
 * On success sets req.user = decoded (with .id)
 */
export const verifyToken = (req, res, next) => {
  try {
    const header = req.headers.authorization || req.headers.Authorization;
    if (!header) return res.status(401).json({ error: "No authorization header" });

    const parts = header.split(" ");
    if (parts.length !== 2 || parts[0] !== "Bearer")
      return res.status(401).json({ error: "Invalid authorization format" });

    const token = parts[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id: ... }
    next();
  } catch (err) {
    console.error("verifyAccessToken error:", err);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};
