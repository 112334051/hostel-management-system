import React, { useEffect, useState } from "react";
import axios from "axios";

const STATUS_STYLES = {
  pending:  { bg: "#FAEEDA", color: "#854F0B", dot: "#BA7517" },
  approved: { bg: "#E1F5EE", color: "#085041", dot: "#1D9E75" },
  rejected: { bg: "#FCEBEB", color: "#791F1F", dot: "#E24B4A" },
};

export default function LeaveRequests() {
  const [leaves, setLeaves]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [filter, setFilter]         = useState("all");
  const [search, setSearch]         = useState("");
  const [rejectModal, setRejectModal] = useState(null); // { leaveId }
  const [rejectRemark, setRejectRemark] = useState("");
  const [remarkErr, setRemarkErr]   = useState("");
  const [toast, setToast]           = useState(null);

  useEffect(() => { fetchLeaves(); }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/leave/all");
      setLeaves(res.data.leaves || res.data);
    } catch (err) {
      showToast("Error fetching leave requests.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/leave/${id}/approve`);
      showToast("Leave approved successfully.");
      fetchLeaves();
    } catch (err) {
      showToast(err.response?.data?.message || "Error approving leave.", "error");
    }
  };

  const openReject = (id) => {
    setRejectModal({ leaveId: id });
    setRejectRemark("");
    setRemarkErr("");
  };

  const handleReject = async () => {
    if (!rejectRemark.trim()) {
      setRemarkErr("Reason for rejection is required.");
      return;
    }
    try {
      await axios.put(`http://localhost:5000/api/leave/${rejectModal.leaveId}/reject`, {
        remarks: rejectRemark,
      });
      showToast("Leave rejected.");
      setRejectModal(null);
      fetchLeaves();
    } catch (err) {
      showToast(err.response?.data?.message || "Error rejecting leave.", "error");
    }
  };

  const counts = {
    all:      leaves.length,
    pending:  leaves.filter((l) => l.status === "pending").length,
    approved: leaves.filter((l) => l.status === "approved").length,
    rejected: leaves.filter((l) => l.status === "rejected").length,
  };

  const filtered = leaves.filter((l) => {
    const matchStatus = filter === "all" || l.status === filter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      l.name?.toLowerCase().includes(q) ||
      l.rollno?.toLowerCase().includes(q) ||
      l.room?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.pageHeader}>
          <div>
            <h1 style={styles.pageTitle}>Leave Requests</h1>
            <p style={styles.pageSubtitle}>Review and manage student leave applications.</p>
          </div>
          <button style={styles.btnRefresh} onClick={fetchLeaves}>↻ Refresh</button>
        </div>

        {/* Stats */}
        <div style={styles.statsRow}>
          {[
            { key: "all",      label: "Total",    color: "#378ADD" },
            { key: "pending",  label: "Pending",  color: "#BA7517" },
            { key: "approved", label: "Approved", color: "#1D9E75" },
            { key: "rejected", label: "Rejected", color: "#E24B4A" },
          ].map(({ key, label, color }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              style={{
                ...styles.statCard,
                borderColor: filter === key ? color : "transparent",
                boxShadow: filter === key ? `0 0 0 2px ${color}30` : "none",
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 700, color, letterSpacing: "-0.03em" }}>
                {counts[key]}
              </div>
              <div style={{ fontSize: 12, color: "#64748b", fontWeight: 500, marginTop: 2 }}>
                {label}
              </div>
            </button>
          ))}
        </div>

        {/* Filters */}
        <div style={styles.filterRow}>
          <input
            style={styles.searchInput}
            placeholder="Search by name, roll number or room..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button style={styles.clearBtn} onClick={() => setSearch("")}>✕</button>
          )}
        </div>

        {/* List */}
        {loading ? (
          <div style={styles.center}>Loading requests...</div>
        ) : filtered.length === 0 ? (
          <div style={styles.empty}>
            <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.4 }}>📭</div>
            <p>No matching leave requests.</p>
          </div>
        ) : (
          filtered.map((leave) => (
            <WardenCard
              key={leave._id}
              leave={leave}
              onApprove={() => handleApprove(leave._id)}
              onReject={() => openReject(leave._id)}
            />
          ))
        )}
      </div>

      {/* Reject Modal */}
      {rejectModal && (
        <div style={styles.modalOverlay} onClick={() => setRejectModal(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Reject Leave Request</h3>
            <p style={styles.modalSubtitle}>
              Please provide a reason. This will be visible to the student.
            </p>
            <textarea
              style={{
                ...styles.modalTextarea,
                borderColor: remarkErr ? "#E24B4A" : "#e2e8f0",
              }}
              placeholder="Reason for rejection (required)..."
              value={rejectRemark}
              onChange={(e) => { setRejectRemark(e.target.value); setRemarkErr(""); }}
              rows={4}
              autoFocus
            />
            {remarkErr && <span style={styles.errMsg}>⚠ {remarkErr}</span>}
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button style={styles.btnRejectConfirm} onClick={handleReject}>
                Confirm Rejection
              </button>
              <button style={styles.btnCancel} onClick={() => setRejectModal(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div style={{ ...styles.toast, ...(toast.type === "error" ? styles.toastError : styles.toastSuccess) }}>
          {toast.type === "success" ? "✓" : "✕"} {toast.msg}
        </div>
      )}
    </div>
  );
}

function WardenCard({ leave, onApprove, onReject }) {
  const [expanded, setExpanded] = useState(false);
  const days = daysBetween(leave.fromDate, leave.toDate);

  return (
    <div style={styles.card}>
      <div style={styles.cardTop}>
        <div style={{ flex: 1 }}>
          <div style={styles.cardTitleRow}>
            <span style={styles.cardName}>{leave.name}</span>
            <span style={styles.tag}>{leave.rollno}</span>
            <span style={styles.tag}>Room {leave.room}</span>
            <StatusBadge status={leave.status} />
            <span style={{ ...styles.tag, background: "#f0f9ff", color: "#0369a1", border: "1px solid #bae6fd" }}>
              {leave.leaveType}
            </span>
          </div>
          <div style={styles.cardMeta}>
            <MetaItem icon="📅">
              {fmtDate(leave.fromDate)} → {fmtDate(leave.toDate)}
              <span style={styles.durationPill}>{days} day{days > 1 ? "s" : ""}</span>
            </MetaItem>
            <MetaItem icon="📍">{leave.destination}</MetaItem>
            <MetaItem icon="📞">{leave.phone}</MetaItem>
          </div>
          <div style={styles.reasonSnippet}>
            {leave.reason?.length > 100 && !expanded
              ? leave.reason.slice(0, 100) + "..."
              : leave.reason}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8, flexShrink: 0 }}>
          <span style={styles.appliedDate}>Applied {fmtDate(leave.createdAt)}</span>
          <button style={styles.expandBtn} onClick={() => setExpanded((p) => !p)}>
            {expanded ? "Less ↑" : "Details ↓"}
          </button>
        </div>
      </div>

      {expanded && (
        <div style={styles.expandedBody}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem 1.5rem" }}>
            <Detail label="Full Reason" value={leave.reason} />
            <Detail label="Contact" value={leave.phone} />
            <Detail label="Guardian" value={leave.parentName} />
            <Detail label="Guardian Phone" value={leave.parentPhone} />
            <Detail label="Destination" value={leave.destination} />
            {leave.approvedBy && <Detail label="Actioned by" value={leave.approvedBy} />}
            {leave.remarksWarden && <Detail label="Warden Remarks" value={leave.remarksWarden} />}
          </div>
        </div>
      )}

      {leave.status === "pending" && (
        <div style={styles.actionBar}>
          <button style={styles.btnApprove} onClick={onApprove}>✓ Approve</button>
          <button style={styles.btnReject} onClick={onReject}>✕ Reject</button>
        </div>
      )}

      {leave.status !== "pending" && (
        <div style={styles.actionBar}>
          <span style={{ fontSize: 12, color: "#94a3b8" }}>
            {leave.status === "approved" ? "✓ Approved" : "✕ Rejected"} by {leave.approvedBy || "Warden"}
          </span>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.pending;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 500, background: s.bg, color: s.color }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot, flexShrink: 0 }} />
      {status}
    </span>
  );
}

function MetaItem({ icon, children }) {
  return <span style={{ fontSize: 13, color: "#475569", display: "flex", alignItems: "center", gap: 5 }}>{icon} {children}</span>;
}

function Detail({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 13, color: "#1e293b", lineHeight: 1.5 }}>{value || "—"}</div>
    </div>
  );
}

function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function daysBetween(a, b) {
  return Math.max(1, Math.round((new Date(b) - new Date(a)) / 86400000) + 1);
}

const styles = {
  page: { minHeight: "100vh", background: "#f7f8fc", fontFamily: "'DM Sans','Segoe UI',sans-serif", padding: "2rem 1rem", color: "#1a202c" },
  container: { maxWidth: 820, margin: "0 auto" },
  pageHeader: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1.5rem" },
  pageTitle: { fontSize: 22, fontWeight: 700, margin: 0, letterSpacing: "-0.02em", color: "#0f172a" },
  pageSubtitle: { fontSize: 13, color: "#64748b", margin: "4px 0 0" },
  statsRow: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "0.75rem", marginBottom: "1.25rem" },
  statCard: { background: "#fff", border: "2px solid transparent", borderRadius: 10, padding: "0.875rem 1rem", textAlign: "center", cursor: "pointer", fontFamily: "inherit", transition: "all .15s" },
  filterRow: { display: "flex", alignItems: "center", gap: 8, marginBottom: "1rem", position: "relative" },
  searchInput: { flex: 1, padding: "9px 14px", fontSize: 13, fontFamily: "inherit", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, color: "#1a202c", outline: "none" },
  clearBtn: { background: "none", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: 14, padding: "4px 8px" },
  card: { background: "#fff", border: "1px solid #e8edf3", borderRadius: 12, marginBottom: "0.875rem", overflow: "hidden" },
  cardTop: { display: "flex", gap: "1rem", padding: "1.125rem 1.25rem", alignItems: "flex-start" },
  cardTitleRow: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 },
  cardName: { fontWeight: 600, fontSize: 15, color: "#0f172a" },
  tag: { fontSize: 11, background: "#f1f5f9", color: "#475569", padding: "2px 8px", borderRadius: 4, fontFamily: "monospace", border: "1px solid #e2e8f0" },
  cardMeta: { display: "flex", flexWrap: "wrap", gap: "0.5rem 1.25rem", marginBottom: 8 },
  durationPill: { fontSize: 11, background: "#E1F5EE", color: "#0F6E56", padding: "1px 7px", borderRadius: 20, fontWeight: 600, marginLeft: 4 },
  reasonSnippet: { fontSize: 13, color: "#475569", lineHeight: 1.5 },
  appliedDate: { fontSize: 11, color: "#94a3b8" },
  expandBtn: { background: "none", border: "1px solid #e2e8f0", borderRadius: 6, padding: "4px 12px", fontSize: 12, color: "#64748b", cursor: "pointer", fontFamily: "inherit" },
  expandedBody: { padding: "1rem 1.25rem", borderTop: "1px solid #f1f5f9" },
  actionBar: { padding: "0.75rem 1.25rem", borderTop: "1px solid #f1f5f9", background: "#fafbfd", display: "flex", gap: 10, alignItems: "center" },
  btnApprove: { background: "#E1F5EE", color: "#085041", border: "1px solid #9FE1CB", borderRadius: 6, padding: "6px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
  btnReject: { background: "#FCEBEB", color: "#A32D2D", border: "1px solid #F7C1C1", borderRadius: 6, padding: "6px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
  btnRefresh: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", color: "#475569" },
  modalOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modal: { background: "#fff", borderRadius: 14, padding: "1.75rem 2rem", width: "100%", maxWidth: 440, boxShadow: "0 20px 60px rgba(0,0,0,.15)" },
  modalTitle: { fontSize: 17, fontWeight: 700, margin: "0 0 6px", color: "#0f172a" },
  modalSubtitle: { fontSize: 13, color: "#64748b", margin: "0 0 1rem" },
  modalTextarea: { width: "100%", padding: "10px 14px", fontSize: 14, fontFamily: "inherit", border: "1.5px solid #e2e8f0", borderRadius: 8, color: "#1a202c", outline: "none", resize: "vertical", boxSizing: "border-box" },
  errMsg: { fontSize: 12, color: "#E24B4A", display: "block", marginTop: 4 },
  btnRejectConfirm: { background: "#E24B4A", color: "#fff", border: "none", borderRadius: 8, padding: "9px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
  btnCancel: { background: "none", border: "1px solid #e2e8f0", borderRadius: 8, padding: "9px 16px", fontSize: 13, color: "#64748b", cursor: "pointer", fontFamily: "inherit" },
  center: { textAlign: "center", padding: "3rem", color: "#94a3b8" },
  empty: { textAlign: "center", padding: "3rem 1rem", color: "#94a3b8" },
  toast: { position: "fixed", bottom: 24, right: 24, padding: "12px 20px", borderRadius: 10, fontSize: 13, fontWeight: 500, fontFamily: "inherit", zIndex: 9999, boxShadow: "0 4px 20px rgba(0,0,0,0.12)", display: "flex", alignItems: "center", gap: 8 },
  toastSuccess: { background: "#E1F5EE", color: "#0F6E56", border: "1px solid #9FE1CB" },
  toastError: { background: "#FCEBEB", color: "#A32D2D", border: "1px solid #F7C1C1" },
};