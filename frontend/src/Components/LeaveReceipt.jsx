import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

export default function LeaveReceipt() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const printRef     = useRef();
  const [leave, setLeave]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  useEffect(() => { fetchLeave(); }, [id]);

  const fetchLeave = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/leave/${id}`);
      if (res.data.status !== "approved") {
        setError("This leave has not been approved yet.");
      } else {
        setLeave(res.data);
      }
    } catch (err) {
      setError("Leave record not found.");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => window.print();

  if (loading) return <div style={styles.center}>Loading receipt...</div>;
  if (error)   return (
    <div style={styles.center}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
      <p style={{ color: "#E24B4A", marginBottom: 16 }}>{error}</p>
      <button style={styles.btnBack} onClick={() => navigate(-1)}>← Go Back</button>
    </div>
  );

  const days = daysBetween(leave.fromDate, leave.toDate);

  return (
    <div style={styles.page}>
      {/* Print styles injected via style tag */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #receipt-print, #receipt-print * { visibility: visible; }
          #receipt-print { position: absolute; top: 0; left: 0; width: 100%; }
          .no-print { display: none !important; }
        }
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@500&display=swap');
      `}</style>

      <div style={styles.container}>
        {/* Back button */}
        <button
          className="no-print"
          style={styles.btnBack}
          onClick={() => navigate(-1)}
        >
          ← Back to My Requests
        </button>

        {/* Receipt card */}
        <div id="receipt-print" ref={printRef} style={styles.receiptCard}>
          {/* Header strip */}
          <div style={styles.receiptHeader}>
            <div style={styles.hosteLogo}>🏛</div>
            <div>
              <div style={styles.hostelName}>Hostel Leave Management</div>
              <div style={styles.hostelSub}>Official Leave Pass · {new Date().getFullYear()}</div>
            </div>
            <div style={styles.stampWrap}>
              <div style={styles.stamp}>APPROVED</div>
            </div>
          </div>

          {/* Student identity */}
          <div style={styles.identityBlock}>
            <div style={styles.avatarCircle}>
              {leave.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={styles.studentName}>{leave.name}</div>
              <div style={styles.studentMeta}>
                <span style={styles.metaPill}>{leave.rollno}</span>
                <span style={styles.metaPill}>Room {leave.room}</span>
                <span style={styles.metaPill}>{leave.leaveType}</span>
              </div>
            </div>
          </div>

          {/* Duration highlight */}
          <div style={styles.durationBar}>
            <DurationItem label="From" value={fmtDate(leave.fromDate)} />
            <div style={styles.durationArrow}>
              <div style={styles.arrowLine} />
              <div style={styles.durationDays}>{days} day{days > 1 ? "s" : ""}</div>
              <div style={styles.arrowLine} />
            </div>
            <DurationItem label="To" value={fmtDate(leave.toDate)} />
          </div>

          {/* Details grid */}
          <div style={styles.detailsSection}>
            <SectionLabel>Leave Details</SectionLabel>
            <div style={styles.detailsGrid}>
              <DetailRow label="Reason" value={leave.reason} full />
              <DetailRow label="Destination" value={leave.destination} full />
              <DetailRow label="Student Contact" value={leave.phone} />
              <DetailRow label="Leave Type" value={leave.leaveType} />
            </div>
          </div>

          <div style={styles.divider} />

          <div style={styles.detailsSection}>
            <SectionLabel>Guardian Information</SectionLabel>
            <div style={styles.detailsGrid}>
              <DetailRow label="Name" value={leave.parentName} />
              <DetailRow label="Phone" value={leave.parentPhone} />
            </div>
          </div>

          <div style={styles.divider} />

          <div style={styles.detailsSection}>
            <SectionLabel>Authorization</SectionLabel>
            <div style={styles.detailsGrid}>
              <DetailRow label="Approved By" value={leave.approvedBy || "Warden"} />
              <DetailRow label="Applied On" value={fmtDate(leave.createdAt)} />
              {leave.remarksWarden && (
                <DetailRow label="Warden Remarks" value={leave.remarksWarden} full />
              )}
            </div>
          </div>

          {/* Footer */}
          <div style={styles.receiptFooter}>
            <div style={styles.footerLeft}>
              <div style={styles.receiptId}>
                Receipt ID: <span style={{ fontFamily: "monospace" }}>{leave._id?.slice(-8).toUpperCase()}</span>
              </div>
              <div style={styles.footerNote}>
                This is a computer-generated leave pass. Valid for the stated dates only.
              </div>
            </div>
            <div style={styles.footerSeal}>
              <div style={styles.seal}>✓</div>
              <div style={{ fontSize: 10, color: "#1D9E75", fontWeight: 600, marginTop: 4 }}>VERIFIED</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="no-print" style={styles.actionRow}>
          <button style={styles.btnPrint} onClick={handlePrint}>
            🖨 Print / Download PDF
          </button>
          <button style={styles.btnShare} onClick={() => {
            navigator.clipboard.writeText(window.location.href);
            alert("Receipt link copied to clipboard.");
          }}>
            🔗 Copy Link
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Sub-components ────────────────────────────────────────────────────────── */

function SectionLabel({ children }) {
  return (
    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#94a3b8", marginBottom: 12 }}>
      {children}
    </div>
  );
}

function DetailRow({ label, value, full }) {
  return (
    <div style={{ gridColumn: full ? "1 / -1" : "auto" }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: "#94a3b8", marginBottom: 3, textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</div>
      <div style={{ fontSize: 14, color: "#1e293b", lineHeight: 1.55 }}>{value || "—"}</div>
    </div>
  );
}

function DurationItem({ label, value }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 700, color: "#0f172a" }}>{value}</div>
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

/* ── Styles ────────────────────────────────────────────────────────────────── */

const styles = {
  page: { minHeight: "100vh", background: "#f7f8fc", fontFamily: "'DM Sans','Segoe UI',sans-serif", padding: "2rem 1rem", color: "#1a202c" },
  container: { maxWidth: 600, margin: "0 auto" },
  center: { minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans','Segoe UI',sans-serif", color: "#64748b", fontSize: 14 },
  btnBack: { background: "none", border: "none", color: "#64748b", fontSize: 13, cursor: "pointer", fontFamily: "inherit", padding: "0 0 1.5rem", display: "block" },
  receiptCard: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, overflow: "hidden", boxShadow: "0 4px 24px rgba(0,0,0,0.06)" },
  receiptHeader: { background: "#0f172a", padding: "1.25rem 1.75rem", display: "flex", alignItems: "center", gap: 14 },
  hosteLogo: { fontSize: 28 },
  hostelName: { fontSize: 15, fontWeight: 700, color: "#fff", letterSpacing: "-0.01em" },
  hostelSub: { fontSize: 12, color: "#94a3b8", marginTop: 2 },
  stampWrap: { marginLeft: "auto" },
  stamp: { border: "2px solid #1D9E75", borderRadius: 6, padding: "4px 14px", fontSize: 11, fontWeight: 800, color: "#1D9E75", letterSpacing: "0.1em" },
  identityBlock: { display: "flex", alignItems: "center", gap: 16, padding: "1.5rem 1.75rem", borderBottom: "1px solid #f1f5f9" },
  avatarCircle: { width: 52, height: 52, borderRadius: "50%", background: "#E1F5EE", color: "#0F6E56", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 700, flexShrink: 0 },
  studentName: { fontSize: 18, fontWeight: 700, color: "#0f172a", letterSpacing: "-0.02em" },
  studentMeta: { display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" },
  metaPill: { fontSize: 11, background: "#f1f5f9", color: "#475569", padding: "2px 8px", borderRadius: 4, border: "1px solid #e2e8f0", fontFamily: "monospace" },
  durationBar: { display: "flex", alignItems: "center", padding: "1.25rem 1.75rem", background: "#fafbfd", borderBottom: "1px solid #f1f5f9", gap: 16 },
  durationArrow: { flex: 1, display: "flex", alignItems: "center", gap: 8 },
  arrowLine: { flex: 1, height: 1, background: "#e2e8f0" },
  durationDays: { fontSize: 12, fontWeight: 700, color: "#1D9E75", background: "#E1F5EE", padding: "3px 12px", borderRadius: 20, whiteSpace: "nowrap" },
  detailsSection: { padding: "1.25rem 1.75rem" },
  detailsGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem 2rem" },
  divider: { height: 1, background: "#f1f5f9", margin: "0 1.75rem" },
  receiptFooter: { background: "#fafbfd", borderTop: "1px solid #f1f5f9", padding: "1rem 1.75rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 },
  footerLeft: { flex: 1 },
  receiptId: { fontSize: 12, color: "#64748b", fontWeight: 500, marginBottom: 4 },
  footerNote: { fontSize: 11, color: "#94a3b8", lineHeight: 1.5 },
  footerSeal: { display: "flex", flexDirection: "column", alignItems: "center" },
  seal: { width: 40, height: 40, borderRadius: "50%", border: "2px solid #1D9E75", display: "flex", alignItems: "center", justifyContent: "center", color: "#1D9E75", fontWeight: 700, fontSize: 18 },
  actionRow: { display: "flex", gap: 12, marginTop: 20, justifyContent: "center" },
  btnPrint: { background: "#0f172a", color: "#fff", border: "none", borderRadius: 8, padding: "11px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
  btnShare: { background: "#fff", color: "#475569", border: "1px solid #e2e8f0", borderRadius: 8, padding: "11px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
};