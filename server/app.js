import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import path from "path";

dotenv.config();
const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://172.20.10.4:5173"], // add mobile access URL
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// serve generated invoices
app.use("/invoices", express.static(path.join(process.cwd(), "invoices")));

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

export default app;
