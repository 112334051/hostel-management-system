const Room = require("../Models/Room");
const User = require("../models/User");


exports.assignRoom = async (req, res) => {
  try {
    const { roomNumber } = req.params;
    const { student1, student2 } = req.body;

    const studentIds = [student1, student2].filter(Boolean);

    // Validate each provided ID exists
    for (const id of studentIds) {
      const exists = await User.findById(id);
      if (!exists) return res.status(400).json({ message: `Student ${id} not found.` });
    }

    // Prevent same student assigned to two rooms
    for (const id of studentIds) {
      const existing = await Room.findOne({
        students: id,
        roomNumber: { $ne: Number(roomNumber) },
      });
      if (existing) {
        const s = await User.findById(id);
        return res.status(400).json({
          message: `${s.name} is already assigned to Room ${existing.roomNumber}.`,
        });
      }
    }

    let room = await Room.findOne({ roomNumber });
    if (!room) room = new Room({ roomNumber });

    room.students = studentIds;
    await room.save();

    res.json({ message: "Room assigned successfully." });
  } catch (err) {
    console.error("assignRoom error:", err);
    res.status(500).json({ message: "Error assigning room.", error: err.message });
  }
};


// 🔹 Get all room data
exports.getAllRooms = async (req, res) => {
  try {
    const rooms = await Room.find().populate("students", "name email");
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: "Error fetching rooms" });
  }
};
// 🔥 Reset all rooms
exports.resetRooms = async (req, res) => {
  try {
    await Room.updateMany(
      {},
      {
        $set: { students: [] }
      }
    );

    res.json({ message: "All rooms reset successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error resetting rooms" });
  }
};

// 🔹 Student view
exports.getMyRoom = async (req, res) => {
  try {
    const { studentId } = req.params;

    const room = await Room.findOne({
      students: studentId,
    });

    res.json(room);

  } catch (err) {
    res.status(500).json({ message: "Error fetching room" });
  }
};

// 🔹 Get all students
exports.getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "student" })
      .select("_id name email");

    res.json(students);

  } catch (err) {
    res.status(500).json({ message: "Error fetching students" });
  }
};