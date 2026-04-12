const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["admin", "student", "warden"], // ✅ updated
      default: "student",
    },
  },
  { timestamps: true }
);

// 🔥 FIX: Prevent overwrite error
module.exports =
  mongoose.models.User || mongoose.model("User", userSchema);