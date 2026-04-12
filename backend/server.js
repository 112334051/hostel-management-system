require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const authRoutes = require("./Routes/authRoutes");
const leaveRoutes = require("./Routes/leaveRoutes");
const userRoutes = require("./Routes/userRoutes");
const roomRoutes = require("./Routes/RoomRoutes");

const app = express();

// Middleware
app.use(cors());

// ✅ These MUST come before your routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("✅ MongoDB Connected Successfully");
})
.catch((err) => {
    console.error("❌ MongoDB Connection Error:", err);
});

// Simple test route

app.use("/api/user", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/leave", leaveRoutes);
app.use("/api/user", userRoutes);
app.use("/api/room", roomRoutes);
// Server Port
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
