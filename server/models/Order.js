// server/models/Order.js
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // require userId (no guest)
    userName: { type: String, required: true },
    userPhone: { type: String, required: true },

    location: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      pincode: { type: String, required: true },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },

    payment: {
      method: { type: String, required: true },
      status: { type: String, default: "Pending" },
    },

    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        name: { type: String, required: true },
        qty: { type: Number, required: true },
        price: { type: Number, required: true },
      },
    ],

    totalAmount: { type: Number, required: true },
    deliveryVerification: { type: String, default: "manual" },
    deliveryOTP: { type: String },
    otpVerified: { type: Boolean, default: false },
    orderStatus: { type: String, default: "pending" },
    isGuest: { type: Boolean, default: false }, // not used now, kept for compatibility
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
