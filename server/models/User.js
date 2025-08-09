import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, unique: true, required: true, trim: true },
    email: { type: String, unique: true, sparse: true, trim: true },
    password: { type: String, required: true },
    otpVerified: { type: Boolean, default: false },
    refreshToken: String,
  },
  { timestamps: true }
);

// Remove old `username` index if it exists
userSchema.pre("save", async function (next) {
  try {
    const indexes = await mongoose.connection.db.collection("users").indexes();
    const usernameIndex = indexes.find(i => i.name === "username_1");
    if (usernameIndex) {
      await mongoose.connection.db.collection("users").dropIndex("username_1");
      console.log("Dropped old username index to prevent E11000 error.");
    }
    next();
  } catch (err) {
    console.error("Index check/drop failed:", err);
    next();
  }
});

export default mongoose.model("User", userSchema);
