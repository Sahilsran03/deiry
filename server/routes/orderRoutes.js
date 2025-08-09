// server/routes/orderRoutes.js
import express from "express";
import { createOrder } from "../controllers/orderController.js";
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Create order - require login (guest disabled)
router.post("/", verifyToken, createOrder);

// Get logged-in user's orders
// router.get("/", verifyToken, getUserOrders);

// Admin: list all orders (you must add admin check where appropriate)
// router.get("/all", verifyToken, getAllOrders);

export default router;
