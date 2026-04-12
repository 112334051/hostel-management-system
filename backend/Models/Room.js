const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({
  roomNumber: {
    type: Number,
    required: true,
    unique: true,
  },

  students: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    }
  ],

}, { timestamps: true });

module.exports = mongoose.model("Room", roomSchema);