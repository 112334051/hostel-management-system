import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const STATUS_STYLES = {
  pending:  { bg: "#FAEEDA", color: "#854F0B", dot: "#BA7517" },
  approved: { bg: "#E1F5EE", color: "#085041", dot: "#1D9E75" },
  rejected: { bg: "#FCEBEB", color: "#791F1F", dot: "#E24B4A" },
};

export default function MyRequests() {
  const [leaves, setLeaves]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState("all");
  const navigate = useNavigate();

  useEffect(() => { fetchLeaves(); }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) { navigate("/login"); return; }
      const res = await axios.get(`http://localhost:5000/api/leave/my/${user.id}`);
      setLeaves(res.data.leaves || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === "all" ? leaves : leaves.filter((l) => l.status === filter);

  const counts = {
    all:      leaves.length,
    pending:  leaves.filter((l) => l.status === "pending").length,
    approved: leaves.filter((l) => l.status === "approved").length,
    rejected: leaves.filter((l) => l.status === "rejected").length,
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.pageHeader}>
          <h1 style={styles.pageTitle}>My Leave Requests</h1>
          <button
            style={styles.btnPrimary}
            onClick={() => navigate("/apply-leave")}
          >
            + New Request
          </button>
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

        {/* List */}
        {loading ? (
          <div style={styles.center}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={styles.empty}>
            <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.4 }}>📭</div>
            <p>No {filter === "all" ? "" : filter} leave requests found.</p>
            <button style={styles.btnPrimary} onClick={() => navigate("/leave/apply")}>
              Apply Now
            </button>
          </div>
        ) : (
          filtered.map((leave) => (
            <LeaveCard key={leave._id} leave={leave} navigate={navigate} />
          ))
        )}
      </div>
    </div>
  );
}

function LeaveCard({ leave, navigate }) {
  const [expanded, setExpanded] = useState(false);
  const s = STATUS_STYLES[leave.status] || STATUS_STYLES.pending;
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
          </div>
          <div style={styles.cardMeta}>
            <MetaItem icon="📅">
              {fmtDate(leave.fromDate)} → {fmtDate(leave.toDate)}
              <span style={styles.durationPill}>{days} day{days > 1 ? "s" : ""}</span>
            </MetaItem>
            <MetaItem icon="🏷">{leave.leaveType || "—"}</MetaItem>
            <MetaItem icon="📍">{leave.destination}</MetaItem>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8, flexShrink: 0 }}>
          <span style={styles.appliedDate}>Applied {fmtDate(leave.createdAt)}</span>
          <button style={styles.expandBtn} onClick={() => setExpanded((p) => !p)}>
            {expanded ? "Less ↑" : "More ↓"}
          </button>
        </div>
      </div>

      {expanded && (
        <div style={styles.expandedBody}>
          <DetailGrid>
            <Detail label="Reason" value={leave.reason} />
            <Detail label="Contact" value={leave.phone} />
            <Detail label="Guardian" value={`${leave.parentName} · ${leave.parentPhone}`} />
            {leave.status !== "pending" && (
              <Detail label="Actioned by" value={leave.approvedBy || "Warden"} />
            )}
            {leave.remarksWarden && (
              <Detail label="Warden Remarks" value={leave.remarksWarden} />
            )}
          </DetailGrid>
        </div>
      )}

      {leave.status === "rejected" && leave.remarksWarden && (
        <div style={styles.rejectedNote}>
          ✕ Rejected: {leave.remarksWarden}
        </div>
      )}

      {leave.status === "approved" && (
        <div style={styles.cardFooter}>
          <button
            style={styles.btnReceipt}
            onClick={() => navigate(`/receipt/${leave._id}`)}
          >
            View Leave Pass →
          </button>
        </div>
      )}
    </div>
  );
}

/* ── Tiny helpers ────────────────────────────────────────────────────────── */

function StatusBadge({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.pending;
  return (
    <span style={{ ...styles.badge, background: s.bg, color: s.color }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot, flexShrink: 0 }} />
      {status}
    </span>
  );
}

function MetaItem({ icon, children }) {
  return (
    <span style={styles.metaItem}>
      {icon} {children}
    </span>
  );
}

function DetailGrid({ children }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem 1.5rem" }}>{children}</div>;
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
  container: { maxWidth: 760, margin: "0 auto" },
  pageHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" },
  pageTitle: { fontSize: 22, fontWeight: 700, margin: 0, letterSpacing: "-0.02em", color: "#0f172a" },
  statsRow: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "0.75rem", marginBottom: "1.25rem" },
  statCard: { background: "#fff", border: "2px solid transparent", borderRadius: 10, padding: "0.875rem 1rem", textAlign: "center", cursor: "pointer", fontFamily: "inherit", transition: "all .15s" },
  card: { background: "#fff", border: "1px solid #e8edf3", borderRadius: 12, marginBottom: "0.875rem", overflow: "hidden" },
  cardTop: { display: "flex", gap: "1rem", padding: "1.125rem 1.25rem", alignItems: "flex-start" },
  cardTitleRow: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 },
  cardName: { fontWeight: 600, fontSize: 15, color: "#0f172a" },
  tag: { fontSize: 11, background: "#f1f5f9", color: "#475569", padding: "2px 8px", borderRadius: 4, fontFamily: "monospace", border: "1px solid #e2e8f0" },
  badge: { display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 500 },
  cardMeta: { display: "flex", flexWrap: "wrap", gap: "0.5rem 1.25rem" },
  metaItem: { fontSize: 13, color: "#475569", display: "flex", alignItems: "center", gap: 5 },
  durationPill: { fontSize: 11, background: "#E1F5EE", color: "#0F6E56", padding: "1px 7px", borderRadius: 20, fontWeight: 600, marginLeft: 4 },
  appliedDate: { fontSize: 11, color: "#94a3b8" },
  expandBtn: { background: "none", border: "1px solid #e2e8f0", borderRadius: 6, padding: "4px 12px", fontSize: 12, color: "#64748b", cursor: "pointer", fontFamily: "inherit" },
  expandedBody: { padding: "0 1.25rem 1.125rem", borderTop: "1px solid #f1f5f9", paddingTop: "1rem" },
  rejectedNote: { background: "#FCEBEB", color: "#A32D2D", fontSize: 12.5, padding: "8px 1.25rem", borderTop: "1px solid #F7C1C1", fontWeight: 500 },
  cardFooter: { padding: "0.75rem 1.25rem", borderTop: "1px solid #f1f5f9", background: "#fafbfd" },
  btnReceipt: { background: "#E1F5EE", color: "#0F6E56", border: "1px solid #9FE1CB", borderRadius: 6, padding: "6px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
  btnPrimary: { background: "#1D9E75", color: "#fff", border: "none", borderRadius: 8, padding: "9px 20px", fontSize: 13, fontWeight: 600, fontFamily: "inherit", cursor: "pointer" },
  center: { textAlign: "center", padding: "3rem", color: "#94a3b8" },
  empty: { textAlign: "center", padding: "3rem 1rem", color: "#94a3b8", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 },
};