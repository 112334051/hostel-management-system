import React, { useEffect, useState } from "react";
import axios from "axios";

const TOTAL_ROOMS = 20;
const STUDENTS_PER_ROOM = 2;

export default function RoomPage() {
  const [rooms, setRooms]               = useState([]);
  const [students, setStudents]         = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [assignees, setAssignees]       = useState(["", ""]);
  const [search, setSearch]             = useState("");
  const [loading, setLoading]           = useState(false);
  const [toast, setToast]               = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [filter, setFilter]             = useState("all"); // all | occupied | vacant

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchRooms();
    fetchStudents();
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchRooms = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/room/all");
      setRooms(res.data);
    } catch {
      showToast("Failed to load rooms.", "error");
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/user/students");
      setStudents(res.data);
    } catch {
      showToast("Failed to load students.", "error");
    }
  };

  const getRoom = (num) => rooms.find((r) => r.roomNumber === num);

  // Students already assigned to any room (except the currently editing room)
  const allocatedStudentIds = new Set(
    rooms
      .filter((r) => r.roomNumber !== selectedRoom)
      .flatMap((r) => r.students?.map((s) => s._id || s) || [])
  );

  const availableStudents = students.filter(
    (s) => !allocatedStudentIds.has(s._id)
  );

  const openModal = (roomNum) => {
    const room = getRoom(roomNum);
    setSelectedRoom(roomNum);
    setAssignees(
      room?.students?.length
        ? room.students.map((s) => s._id || s)
        : ["", ""]
    );
    setSearch("");
  };

  const handleAssigneeChange = (index, value) => {
    setAssignees((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleAssign = async () => {
    const filled = assignees.filter(Boolean);
    if (filled.length === 0) {
      showToast("Select at least one student.", "error");
      return;
    }
    // Prevent duplicate selection
    if (filled.length === 2 && filled[0] === filled[1]) {
      showToast("Cannot assign the same student twice.", "error");
      return;
    }

    setLoading(true);
    try {
      await axios.put(
        `http://localhost:5000/api/room/assign/${selectedRoom}`,
        { student1: assignees[0] || null, student2: assignees[1] || null }
      );
      showToast(`Room ${selectedRoom} assigned successfully.`);
      setSelectedRoom(null);
      fetchRooms();
    } catch (err) {
      showToast(err.response?.data?.message || "Error assigning room.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setLoading(true);
    try {
      await axios.delete("http://localhost:5000/api/room/reset");
      showToast("All rooms cleared successfully.");
      setConfirmReset(false);
      fetchRooms();
    } catch {
      showToast("Error resetting rooms.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Stats
  const occupiedRooms  = rooms.filter((r) => r.students?.length > 0).length;
  const vacantRooms    = TOTAL_ROOMS - occupiedRooms;
  const totalAllocated = rooms.reduce((a, r) => a + (r.students?.length || 0), 0);

  // Filter rooms for display
  const filteredRoomNumbers = [...Array(TOTAL_ROOMS)].map((_, i) => i + 1).filter((num) => {
    const room = getRoom(num);
    const occupied = room?.students?.length > 0;
    if (filter === "occupied") return occupied;
    if (filter === "vacant")   return !occupied;
    return true;
  });

  if (user?.role === "student") return <StudentRoom />;

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <div style={styles.pageHeader}>
          <div>
            <h1 style={styles.pageTitle}>Room Allocation</h1>
            <p style={styles.pageSubtitle}>Manage hostel room assignments for all students.</p>
          </div>
          <button
            style={styles.btnDanger}
            onClick={() => setConfirmReset(true)}
          >
            ↺ Reset All Rooms
          </button>
        </div>

        {/* Stats */}
        <div style={styles.statsRow}>
          {[
            { label: "Total Rooms",      value: TOTAL_ROOMS,    color: "#378ADD" },
            { label: "Occupied",         value: occupiedRooms,  color: "#1D9E75" },
            { label: "Vacant",           value: vacantRooms,    color: "#BA7517" },
            { label: "Students Housed",  value: totalAllocated, color: "#7F77DD" },
          ].map(({ label, value, color }) => (
            <div key={label} style={styles.statCard}>
              <div style={{ fontSize: 26, fontWeight: 700, color, letterSpacing: "-0.03em" }}>{value}</div>
              <div style={{ fontSize: 12, color: "#64748b", fontWeight: 500, marginTop: 3 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div style={styles.filterRow}>
          {["all", "occupied", "vacant"].map((f) => (
            <button
              key={f}
              style={{ ...styles.filterTab, ...(filter === f ? styles.filterTabActive : {}) }}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Room Grid */}
        <div style={styles.roomGrid}>
          {filteredRoomNumbers.map((roomNumber) => {
            const room = getRoom(roomNumber);
            const occupied = room?.students?.length > 0;
            const full = room?.students?.length >= STUDENTS_PER_ROOM;

            return (
              <button
                key={roomNumber}
                style={{
                  ...styles.roomCard,
                  ...(occupied ? styles.roomCardOccupied : styles.roomCardVacant),
                  ...(full ? styles.roomCardFull : {}),
                }}
                onClick={() => openModal(roomNumber)}
              >
                <div style={styles.roomNumber}>
                  <span style={styles.roomLabel}>Room</span>
                  <span style={styles.roomNum}>{roomNumber}</span>
                </div>
                <div style={styles.roomOccupancy}>
                  {[...Array(STUDENTS_PER_ROOM)].map((_, i) => {
                    const student = room?.students?.[i];
                    return (
                      <div key={i} style={styles.occupancyDot(!!student)} title={student?.name || "Vacant"} />
                    );
                  })}
                </div>
                {occupied ? (
                  <div style={styles.roomStudentList}>
                    {room.students.map((s) => (
                      <div key={s._id} style={styles.roomStudentName}>
                        {s.name?.split(" ")[0]}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={styles.vacantLabel}>Vacant</div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Assignment Modal */}
      {selectedRoom !== null && (
        <div style={styles.overlay} onClick={() => setSelectedRoom(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>Assign Room {selectedRoom}</h2>
                <p style={styles.modalSub}>Select up to 2 students. Only unallocated students are shown.</p>
              </div>
              <button style={styles.closeBtn} onClick={() => setSelectedRoom(null)}>✕</button>
            </div>

            {/* Search */}
            <input
              style={styles.searchInput}
              placeholder="Search by name, ID or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {/* Slot selectors */}
            {[0, 1].map((i) => (
              <div key={i} style={styles.slotBlock}>
                <label style={styles.slotLabel}>Student {i + 1}</label>
                <StudentSelect
                  students={availableStudents}
                  value={assignees[i]}
                  search={search}
                  excluded={assignees[i === 0 ? 1 : 0]}
                  onChange={(val) => handleAssigneeChange(i, val)}
                />
              </div>
            ))}

            {/* Currently assigned preview */}
            {assignees.some(Boolean) && (
              <div style={styles.previewBox}>
                <div style={styles.previewLabel}>Preview</div>
                {assignees.map((id, i) => {
                  const s = students.find((x) => x._id === id);
                  return s ? (
                    <div key={i} style={styles.previewStudent}>
                      <div style={styles.previewAvatar}>{s.name?.charAt(0)}</div>
                      <div>
                        <div style={styles.previewName}>{s.name}</div>
                        <div style={styles.previewMeta}>{s.rollno || s.studentId || "—"} · {s.department || s.dept || "—"}</div>
                      </div>
                    </div>
                  ) : null;
                })}
              </div>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button
                style={styles.btnPrimary}
                onClick={handleAssign}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Assignment"}
              </button>
              <button style={styles.btnGhost} onClick={() => setSelectedRoom(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirm Modal */}
      {confirmReset && (
        <div style={styles.overlay} onClick={() => setConfirmReset(false)}>
          <div style={{ ...styles.modal, maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: 36, marginBottom: 12, textAlign: "center" }}>⚠️</div>
            <h2 style={{ ...styles.modalTitle, textAlign: "center" }}>Reset All Rooms?</h2>
            <p style={{ ...styles.modalSub, textAlign: "center", marginBottom: 20 }}>
              This will remove all student allocations from every room. This action cannot be undone.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button style={styles.btnDanger} onClick={handleReset} disabled={loading}>
                {loading ? "Resetting..." : "Yes, Reset All"}
              </button>
              <button style={styles.btnGhost} onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{ ...styles.toast, ...(toast.type === "error" ? styles.toastError : styles.toastSuccess) }}>
          {toast.type === "success" ? "✓" : "✕"} {toast.msg}
        </div>
      )}
    </div>
  );
}

/* ── Student Selector ───────────────────────────────────────────────────────── */

function StudentSelect({ students, value, search, excluded, onChange }) {
  const filtered = students.filter((s) => {
    if (s._id === excluded) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      s.name?.toLowerCase().includes(q) ||
      s.rollno?.toLowerCase().includes(q) ||
      s.studentId?.toLowerCase().includes(q) ||
      s.department?.toLowerCase().includes(q) ||
      s.dept?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q)
    );
  });

  return (
    <div style={styles.studentSelectWrap}>
      {/* Clear option */}
      <div
        style={{ ...styles.studentOption, ...(value === "" ? styles.studentOptionSelected : {}) }}
        onClick={() => onChange("")}
      >
        <span style={{ color: "#94a3b8", fontSize: 13 }}>— No student (leave slot empty)</span>
      </div>

      {filtered.length === 0 ? (
        <div style={styles.noStudents}>No unallocated students match your search.</div>
      ) : (
        filtered.map((s) => (
          <div
            key={s._id}
            style={{ ...styles.studentOption, ...(value === s._id ? styles.studentOptionSelected : {}) }}
            onClick={() => onChange(s._id)}
          >
            <div style={styles.studentAvatar}>{s.name?.charAt(0)?.toUpperCase()}</div>
            <div style={{ flex: 1 }}>
              <div style={styles.studentName}>{s.name}</div>
              <div style={styles.studentMeta}>
                <span style={styles.metaTag}>{s.rollno || s.studentId || "No ID"}</span>
                <span style={styles.metaTag}>{s.department || s.dept || "No Dept"}</span>
                <span style={{ color: "#94a3b8", fontSize: 11 }}>{s.email}</span>
              </div>
            </div>
            {value === s._id && <span style={{ color: "#1D9E75", fontWeight: 700 }}>✓</span>}
          </div>
        ))
      )}
    </div>
  );
}

/* ── Student View ───────────────────────────────────────────────────────────── */

function StudentRoom() {
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        const res = await axios.get(`http://localhost:5000/api/room/my/${user.id}`);
        setRoom(res.data);
      } catch {
        /* no room assigned */
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, []);

  return (
    <div style={styles.page}>
      <div style={{ ...styles.container, maxWidth: 480 }}>
        <div style={styles.pageHeader}>
          <div>
            <h1 style={styles.pageTitle}>My Room</h1>
            <p style={styles.pageSubtitle}>Your current hostel room assignment.</p>
          </div>
        </div>

        {loading ? (
          <div style={styles.center}>Loading...</div>
        ) : room ? (
          <div style={styles.studentRoomCard}>
            <div style={styles.bigRoomNum}>Room {room.roomNumber}</div>

            <div style={styles.divider} />

            <div style={{ marginTop: "1rem" }}>
              <div style={styles.sectionLabel}>Roommates</div>
              {room.students?.map((s, i) => (
                <div key={s._id} style={styles.roommateRow}>
                  <div style={styles.roommateAvatar}>{s.name?.charAt(0)}</div>
                  <div>
                    <div style={styles.roommateName}>
                      {s.name}
                      {s._id === JSON.parse(localStorage.getItem("user"))?.id && (
                        <span style={styles.youBadge}>You</span>
                      )}
                    </div>
                    <div style={styles.roommateMeta}>{s.email}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={styles.emptyCard}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🏠</div>
            <div style={{ fontWeight: 600, fontSize: 16, color: "#0f172a" }}>No Room Assigned</div>
            <div style={{ fontSize: 13, color: "#64748b", marginTop: 6 }}>
              Please contact the warden to get a room assigned.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Styles ─────────────────────────────────────────────────────────────────── */

const styles = {
  page: { minHeight: "100vh", background: "#f7f8fc", fontFamily: "'DM Sans','Segoe UI',sans-serif", padding: "2rem 1rem", color: "#1a202c" },
  container: { maxWidth: 900, margin: "0 auto" },
  pageHeader: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1.5rem", gap: "1rem", flexWrap: "wrap" },
  pageTitle: { fontSize: 22, fontWeight: 700, margin: 0, letterSpacing: "-0.02em", color: "#0f172a" },
  pageSubtitle: { fontSize: 13, color: "#64748b", margin: "4px 0 0" },

  statsRow: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "0.75rem", marginBottom: "1.25rem" },
  statCard: { background: "#fff", border: "1px solid #e8edf3", borderRadius: 10, padding: "0.875rem 1rem", textAlign: "center" },

  filterRow: { display: "flex", gap: 8, marginBottom: "1.25rem" },
  filterTab: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 7, padding: "6px 18px", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", color: "#475569", transition: "all .15s" },
  filterTabActive: { background: "#0f172a", color: "#fff", borderColor: "#0f172a" },

  roomGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: "0.875rem" },
  roomCard: { border: "none", borderRadius: 12, padding: "1rem 0.875rem", cursor: "pointer", fontFamily: "inherit", textAlign: "center", transition: "transform .12s, box-shadow .12s", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 },
  roomCardVacant: { background: "#fff", border: "1.5px dashed #cbd5e1" },
  roomCardOccupied: { background: "#E1F5EE", border: "1.5px solid #9FE1CB" },
  roomCardFull: { background: "#E1F5EE", border: "1.5px solid #1D9E75" },

  roomNumber: { display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1 },
  roomLabel: { fontSize: 10, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.06em" },
  roomNum: { fontSize: 22, fontWeight: 800, color: "#0f172a", letterSpacing: "-0.03em" },
  roomOccupancy: { display: "flex", gap: 5, marginTop: 2 },
  occupancyDot: (filled) => ({
    width: 8, height: 8, borderRadius: "50%",
    background: filled ? "#1D9E75" : "#e2e8f0",
    transition: "background .2s",
  }),
  roomStudentList: { display: "flex", flexDirection: "column", gap: 2, width: "100%" },
  roomStudentName: { fontSize: 11, fontWeight: 500, color: "#085041", background: "#fff", borderRadius: 4, padding: "2px 6px", textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  vacantLabel: { fontSize: 11, color: "#94a3b8", fontWeight: 500 },

  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" },
  modal: { background: "#fff", borderRadius: 16, padding: "1.75rem", width: "100%", maxWidth: 520, boxShadow: "0 20px 60px rgba(0,0,0,.15)", maxHeight: "90vh", overflowY: "auto" },
  modalHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" },
  modalTitle: { fontSize: 18, fontWeight: 700, margin: 0, color: "#0f172a", letterSpacing: "-0.02em" },
  modalSub: { fontSize: 13, color: "#64748b", margin: "4px 0 0" },
  closeBtn: { background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "#94a3b8", padding: "0 4px" },

  searchInput: { width: "100%", padding: "9px 14px", fontSize: 13, fontFamily: "inherit", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, color: "#1a202c", outline: "none", marginBottom: "1rem", boxSizing: "border-box" },

  slotBlock: { marginBottom: "1rem" },
  slotLabel: { fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 6 },

  studentSelectWrap: { border: "1px solid #e2e8f0", borderRadius: 10, overflow: "hidden", maxHeight: 200, overflowY: "auto" },
  studentOption: { display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", cursor: "pointer", transition: "background .1s", borderBottom: "1px solid #f1f5f9" },
  studentOptionSelected: { background: "#E1F5EE" },
  studentAvatar: { width: 34, height: 34, borderRadius: "50%", background: "#E1F5EE", color: "#0F6E56", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, flexShrink: 0 },
  studentName: { fontSize: 13, fontWeight: 600, color: "#0f172a" },
  studentMeta: { display: "flex", gap: 6, marginTop: 3, flexWrap: "wrap", alignItems: "center" },
  metaTag: { fontSize: 11, background: "#f1f5f9", color: "#475569", padding: "1px 7px", borderRadius: 4, border: "1px solid #e2e8f0", fontFamily: "monospace" },
  noStudents: { padding: "1rem", fontSize: 13, color: "#94a3b8", textAlign: "center" },

  previewBox: { background: "#fafbfd", border: "1px solid #e8edf3", borderRadius: 10, padding: "0.875rem 1rem", marginTop: 4 },
  previewLabel: { fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 },
  previewStudent: { display: "flex", alignItems: "center", gap: 10, marginBottom: 6 },
  previewAvatar: { width: 30, height: 30, borderRadius: "50%", background: "#E1F5EE", color: "#0F6E56", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13 },
  previewName: { fontSize: 13, fontWeight: 600, color: "#0f172a" },
  previewMeta: { fontSize: 11, color: "#64748b", marginTop: 2 },

  btnPrimary: { background: "#1D9E75", color: "#fff", border: "none", borderRadius: 8, padding: "10px 24px", fontSize: 14, fontWeight: 600, fontFamily: "inherit", cursor: "pointer" },
  btnDanger: { background: "#FCEBEB", color: "#A32D2D", border: "1px solid #F7C1C1", borderRadius: 8, padding: "9px 18px", fontSize: 13, fontWeight: 600, fontFamily: "inherit", cursor: "pointer" },
  btnGhost: { background: "none", border: "1px solid #e2e8f0", borderRadius: 8, padding: "9px 16px", fontSize: 13, color: "#64748b", cursor: "pointer", fontFamily: "inherit" },

  studentRoomCard: { background: "#fff", border: "1px solid #e8edf3", borderRadius: 16, padding: "2rem", boxShadow: "0 4px 24px rgba(0,0,0,.05)" },
  bigRoomNum: { fontSize: 48, fontWeight: 800, color: "#0f172a", letterSpacing: "-0.04em", textAlign: "center" },
  divider: { height: 1, background: "#f1f5f9", margin: "1.25rem 0 0" },
  sectionLabel: { fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 },
  roommateRow: { display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #f1f5f9" },
  roommateAvatar: { width: 40, height: 40, borderRadius: "50%", background: "#E1F5EE", color: "#0F6E56", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16 },
  roommateName: { fontSize: 14, fontWeight: 600, color: "#0f172a", display: "flex", alignItems: "center", gap: 6 },
  roommateMeta: { fontSize: 12, color: "#64748b", marginTop: 2 },
  youBadge: { fontSize: 10, background: "#E1F5EE", color: "#0F6E56", padding: "1px 7px", borderRadius: 20, fontWeight: 600 },

  emptyCard: { background: "#fff", border: "1.5px dashed #cbd5e1", borderRadius: 16, padding: "3rem 2rem", textAlign: "center" },
  center: { textAlign: "center", padding: "3rem", color: "#94a3b8" },

  toast: { position: "fixed", bottom: 24, right: 24, padding: "12px 20px", borderRadius: 10, fontSize: 13, fontWeight: 500, fontFamily: "inherit", zIndex: 9999, boxShadow: "0 4px 20px rgba(0,0,0,0.12)", display: "flex", alignItems: "center", gap: 8 },
  toastSuccess: { background: "#E1F5EE", color: "#0F6E56", border: "1px solid #9FE1CB" },
  toastError: { background: "#FCEBEB", color: "#A32D2D", border: "1px solid #F7C1C1" },
};