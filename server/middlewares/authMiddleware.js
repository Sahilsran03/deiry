import jwt from "jsonwebtoken";

export const verifyToken = {
  // Require login for the route
  required: (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded; // { id: userId }
      next();
    } catch {
      return res.status(401).json({ message: "Invalid token" });
    }
  },

  // Optional login: if token is valid, attach user; otherwise, continue as guest
  optional: (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
      } catch {
        console.warn("⚠ Invalid token, continuing as guest");
      }
    }
    next();
  }
};
