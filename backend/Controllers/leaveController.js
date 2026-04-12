const Leave = require("../Models/Leave");

// ─── Helpers ────────────────────────────────────────────────────────────────

const PHONE_REGEX = /^[+]?[\d\s\-]{8,15}$/;

function validateLeaveBody(body) {
  const {
    name, rollno, room, leaveType, phone,
    parentName, parentPhone, destination, reason,
    fromDate, toDate,
  } = body;

  const errors = [];

  if (!name?.trim())        errors.push("Name is required.");
  if (!rollno?.trim())      errors.push("Roll number is required.");
  if (!room?.trim())        errors.push("Room number is required.");
  if (!leaveType)           errors.push("Leave type is required.");
  if (!PHONE_REGEX.test(phone?.trim() || ""))
                            errors.push("A valid contact phone number is required.");
  if (!parentName?.trim())  errors.push("Guardian name is required.");
  if (!PHONE_REGEX.test(parentPhone?.trim() || ""))
                            errors.push("A valid guardian phone number is required.");
  if (!destination?.trim()) errors.push("Destination address is required.");
  if (!reason?.trim() || reason.trim().length < 20)
                            errors.push("Reason must be at least 20 characters.");

  if (!fromDate)            errors.push("From date is required.");
  if (!toDate)              errors.push("To date is required.");

  if (fromDate && toDate) {
    const from = new Date(fromDate);
    const to   = new Date(toDate);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    if (isNaN(from.getTime())) errors.push("From date is invalid.");
    if (isNaN(to.getTime()))   errors.push("To date is invalid.");
    if (from < tomorrow)       errors.push("Leave must be applied at least 1 day in advance.");
    if (to < from)             errors.push("To date must be on or after from date.");
  }

  return errors;
}

// ─── 1. Apply Leave (Student) ────────────────────────────────────────────────

exports.applyLeave = async (req, res) => {
  try {
    const errors = validateLeaveBody(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ message: "Validation failed.", errors });
    }

    const {
      name, rollno, room, leaveType, phone,
      parentName, parentPhone, destination, reason,
      fromDate, toDate,
    } = req.body;

    // studentId comes from auth middleware (req.user) in production;
    // falling back to body for now so your existing flow still works.
    const studentId = req.user?.id || req.body.studentId;
    if (!studentId) {
      return res.status(401).json({ message: "Unauthorised. Please log in." });
    }

    const newLeave = new Leave({
      studentId,
      name: name.trim(),
      rollno: rollno.trim(),
      room: room.trim(),
      leaveType,
      phone: phone.trim(),
      parentName: parentName.trim(),
      parentPhone: parentPhone.trim(),
      destination: destination.trim(),
      reason: reason.trim(),
      fromDate,
      toDate,
    });

    await newLeave.save();

    res.status(201).json({
      message: "Leave application submitted successfully.",
      leave: newLeave,
    });
  } catch (error) {
    console.error("applyLeave error:", error);
    res.status(500).json({ message: "Error submitting leave.", error: error.message });
  }
};

// ─── 2. Get My Leaves (Student) ──────────────────────────────────────────────

exports.getMyLeaves = async (req, res) => {
  try {
    const studentId = req.params.studentId || req.user?.id;

    if (!studentId) {
      return res.status(400).json({ message: "Student ID is required." });
    }

    const { status, page = 1, limit = 20 } = req.query;
    const filter = { studentId };
    if (status && ["pending", "approved", "rejected"].includes(status)) {
      filter.status = status;
    }

    const leaves = await Leave.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Leave.countDocuments(filter);

    res.status(200).json({ leaves, total, page: Number(page), limit: Number(limit) });
  } catch (error) {
    console.error("getMyLeaves error:", error);
    res.status(500).json({ message: "Error fetching your leaves.", error: error.message });
  }
};

// ─── 3. Get All Leaves (Warden) ──────────────────────────────────────────────

exports.getAllLeaves = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (status && ["pending", "approved", "rejected"].includes(status)) {
      filter.status = status;
    }

    if (search?.trim()) {
      const q = search.trim();
      filter.$or = [
        { name:   { $regex: q, $options: "i" } },
        { rollno: { $regex: q, $options: "i" } },
        { room:   { $regex: q, $options: "i" } },
      ];
    }

    const leaves = await Leave.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Leave.countDocuments(filter);
    const counts = await Leave.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const summary = { pending: 0, approved: 0, rejected: 0 };
    counts.forEach(({ _id, count }) => { if (_id in summary) summary[_id] = count; });

    res.status(200).json({ leaves, total, page: Number(page), limit: Number(limit), summary });
  } catch (error) {
    console.error("getAllLeaves error:", error);
    res.status(500).json({ message: "Error fetching leave requests.", error: error.message });
  }
};

// ─── 4. Get Single Leave by ID ───────────────────────────────────────────────

exports.getLeaveById = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id).populate("studentId", "name email");
    if (!leave) {
      return res.status(404).json({ message: "Leave record not found." });
    }
    res.status(200).json(leave);
  } catch (error) {
    console.error("getLeaveById error:", error);
    res.status(500).json({ message: "Error fetching leave.", error: error.message });
  }
};

exports.approveLeave = async (req, res) => {
  try {
    const remarks    = req.body?.remarks;          // ✅ safe even if body is undefined
    const wardenName = req.user?.name || "Warden";

    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found." });

    if (leave.status !== "pending") {
      return res.status(400).json({
        message: `Leave is already ${leave.status} and cannot be changed.`,
      });
    }

    leave.status        = "approved";
    leave.approvedBy    = wardenName;
    leave.remarksWarden = remarks?.trim() || null;
    await leave.save();

    res.status(200).json({ message: "Leave approved.", leave });
  } catch (error) {
    console.error("approveLeave error:", error);
    res.status(500).json({ message: "Error approving leave.", error: error.message });
  }
};

exports.rejectLeave = async (req, res) => {
  try {
    const remarks    = req.body?.remarks;          // ✅ safe
    const wardenName = req.user?.name || "Warden";

    if (!remarks?.trim()) {
      return res.status(400).json({ message: "A reason for rejection is required." });
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found." });

    if (leave.status !== "pending") {
      return res.status(400).json({
        message: `Leave is already ${leave.status} and cannot be changed.`,
      });
    }

    leave.status        = "rejected";
    leave.approvedBy    = wardenName;
    leave.remarksWarden = remarks.trim();
    await leave.save();

    res.status(200).json({ message: "Leave rejected.", leave });
  } catch (error) {
    console.error("rejectLeave error:", error);
    res.status(500).json({ message: "Error rejecting leave.", error: error.message });
  }
};

// ─── 6. Reject Leave (Warden) ────────────────────────────────────────────────

exports.rejectLeave = async (req, res) => {
  try {
    const { remarks } = req.body;
    const wardenName = req.user?.name || "Warden";

    if (!remarks?.trim()) {
      return res.status(400).json({ message: "A reason for rejection is required." });
    }

    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found." });

    if (leave.status !== "pending") {
      return res.status(400).json({
        message: `Leave is already ${leave.status} and cannot be changed.`,
      });
    }

    leave.status        = "rejected";
    leave.approvedBy    = wardenName;
    leave.remarksWarden = remarks.trim();
    await leave.save();

    res.status(200).json({ message: "Leave rejected.", leave });
  } catch (error) {
    console.error("rejectLeave error:", error);
    res.status(500).json({ message: "Error rejecting leave.", error: error.message });
  }
};