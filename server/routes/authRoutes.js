// server/routes/authRoutes.js
import express from "express";
import { register, login, refreshAccessToken, logout } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refreshAccessToken); // uses cookie
router.post("/logout", logout); // clears cookie

export default router;
