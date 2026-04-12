const express = require("express");
const router = express.Router();

const {
  getProfile,
  getAllStudents,
  updateProfile,
  changePassword,
} = require("../Controllers/userController");

// ✅ Specific static routes FIRST — before any /:id routes
router.get("/students", getAllStudents);

// ✅ change-password must be before /:id, otherwise Express
//    matches "change-password" as the :id param → 404
router.put("/:id/change-password", changePassword);

// Dynamic routes last
router.get("/:id", getProfile);
router.put("/:id", updateProfile);

module.exports = router;