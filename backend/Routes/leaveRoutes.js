const express = require("express");
const router  = express.Router();

const {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  getLeaveById,
  approveLeave,
  rejectLeave,
} = require("../Controllers/leaveController");

// ── Student routes ─────────────────────────────────────────────
router.post("/apply",         applyLeave);
router.get("/my/:studentId",  getMyLeaves);

// ── Warden routes ──────────────────────────────────────────────
// ⚠️ /all MUST be declared before /:id
router.get("/all",            getAllLeaves);
router.put("/:id/approve",    approveLeave);
router.put("/:id/reject",     rejectLeave);

// ── Shared (single record) ─────────────────────────────────────
// /:id must always be LAST among GET routes
router.get("/:id",            getLeaveById);

module.exports = router;