// server/routes/orderRoutes.js
import express from "express";
import { createOrder } from "../controllers/orderController.js"; 
import { verifyToken } from "../middlewares/authMiddleware.js";
const router = express.Router();

// Create order (Guest or logged-in user)
router.post("/", createOrder);

// Admin: Get all orders
// router.get("/", verifyToken.required, getOrders);

// // Client: Get own orders
// router.get("/my", verifyToken.required, getUserOrders);

// // Verify OTP on delivery
// router.post("/verify-otp", verifyOtp);
export default router;
