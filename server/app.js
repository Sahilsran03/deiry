// server/server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import path from "path";

import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

dotenv.config();
const app = express();

// app.use(
//   cors({
//     origin: ["http://localhost:5173"], // add other origins if needed
//     credentials: true,
//   })
// );

const DEV_ORIGIN = "http://localhost:5173";

app.use(
  cors({
    origin: process.env.NODE_ENV === "production" ? process.env.FRONTEND_ORIGIN : DEV_ORIGIN,
    credentials: true,
  }));


app.use(express.json());
app.use(cookieParser());

// Serve static invoices if you generate any
app.use("/invoices", express.static(path.join(process.cwd(), "invoices")));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

// Default root
app.get("/", (req, res) => res.json({ ok: true }));

// Connect to DB and start
const PORT = process.env.PORT || 8080;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on :${PORT}`));
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
  });

export default app;
