const express = require("express");
const router = express.Router();

const {
  assignRoom,
  getAllRooms,
  getMyRoom,
  resetRooms
} = require("../Controllers/roomController");

// 🔹 Warden Routes
router.get("/all", getAllRooms);    
router.delete("/reset", resetRooms);             // Get all rooms
router.put("/assign/:roomNumber", assignRoom);  // Assign students to room
// 🔹 Student Route
router.get("/my/:studentId", getMyRoom);        // Get logged-in student's room

module.exports = router;