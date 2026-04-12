import React, { useState } from "react";
import axios from "axios";

const LEAVE_TYPES = [
  "Home Visit",
  "Medical Leave",
  "Family Emergency",
  "Event / Competition",
  "Other",
];

const PHONE_REGEX = /^[+]?[\d\s\-]{8,15}$/;

const initialForm = {
  name: "",
  rollno: "",
  room: "",
  leaveType: "",
  phone: "",
  parentName: "",
  parentPhone: "",
  destination: "",
  reason: "",
  fromDate: "",
  toDate: "",
};

export default function LeavePage() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Full name is required.";
    if (!form.rollno.trim()) e.rollno = "Roll number is required.";
    if (!form.room.trim()) e.room = "Room number is required.";
    if (!form.leaveType) e.leaveType = "Please select a leave type.";
    if (!PHONE_REGEX.test(form.phone.trim())) e.phone = "Enter a valid phone number.";
    if (!form.parentName.trim()) e.parentName = "Guardian name is required.";
    if (!PHONE_REGEX.test(form.parentPhone.trim())) e.parentPhone = "Enter a valid guardian phone.";
    if (!form.destination.trim()) e.destination = "Destination address is required.";
    if (!form.reason.trim() || form.reason.trim().length < 20)
      e.reason = "Reason must be at least 20 characters.";

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (!form.fromDate) {
      e.fromDate = "From date is required.";
    } else if (new Date(form.fromDate) < tomorrow) {
      e.fromDate = "Must be at least 1 day in advance.";
    }

    if (!form.toDate) {
      e.toDate = "To date is required.";
    } else if (form.fromDate && new Date(form.toDate) < new Date(form.fromDate)) {
      e.toDate = "Must be on or after from date.";
    }

    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstErrEl = document.querySelector("[data-field].error");
      firstErrEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      showToast("Please log in first.", "error");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/leave/apply", {
        ...form,
        studentId: user.id,
      });
      showToast(res.data.message || "Leave submitted successfully!");
      setForm(initialForm);
      setErrors({});
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (serverErrors?.length) {
        showToast(serverErrors[0], "error");
      } else {
        showToast(err.response?.data?.message || "Submission failed.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const days =
    form.fromDate && form.toDate
      ? Math.max(
          1,
          Math.round(
            (new Date(form.toDate) - new Date(form.fromDate)) / 86400000
          ) + 1
        )
      : null;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.pageHeader}>
          <div style={styles.headerIcon}>📋</div>
          <div>
            <h1 style={styles.pageTitle}>Apply for Leave</h1>
            <p style={styles.pageSubtitle}>
              All fields are required. Apply at least 24 hours in advance.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Personal Info */}
          <Section title="Personal Information">
            <div style={styles.grid2}>
              <Field label="Full Name" error={errors.name}>
                <input
                  style={inputStyle(errors.name)}
                  name="name"
                  placeholder="As per hostel records"
                  value={form.name}
                  onChange={handleChange}
                  maxLength={80}
                />
              </Field>
              <Field label="Roll Number" error={errors.rollno}>
                <input
                  style={inputStyle(errors.rollno)}
                  name="rollno"
                  placeholder="e.g. 22CS1045"
                  value={form.rollno}
                  onChange={handleChange}
                  maxLength={20}
                />
              </Field>
              <Field label="Room Number" error={errors.room}>
                <input
                  style={inputStyle(errors.room)}
                  name="room"
                  placeholder="e.g. A-204"
                  value={form.room}
                  onChange={handleChange}
                  maxLength={10}
                />
              </Field>
              <Field label="Your Contact During Leave" error={errors.phone}>
                <input
                  style={inputStyle(errors.phone)}
                  name="phone"
                  type="tel"
                  placeholder="+91 9876543210"
                  value={form.phone}
                  onChange={handleChange}
                  maxLength={15}
                />
              </Field>
            </div>
          </Section>

          {/* Leave Details */}
          <Section title="Leave Details">
            <div style={styles.grid2}>
              <Field label="Leave Type" error={errors.leaveType}>
                <select
                  style={inputStyle(errors.leaveType)}
                  name="leaveType"
                  value={form.leaveType}
                  onChange={handleChange}
                >
                  <option value="">Select a type...</option>
                  {LEAVE_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </Field>
              <div /> {/* spacer */}
              <Field label="From Date" error={errors.fromDate}>
                <input
                  style={inputStyle(errors.fromDate)}
                  name="fromDate"
                  type="date"
                  value={form.fromDate}
                  onChange={handleChange}
                />
              </Field>
              <Field label="To Date" error={errors.toDate}>
                <div style={{ position: "relative" }}>
                  <input
                    style={inputStyle(errors.toDate)}
                    name="toDate"
                    type="date"
                    value={form.toDate}
                    onChange={handleChange}
                  />
                  {days && (
                    <span style={styles.daysBadge}>{days} day{days > 1 ? "s" : ""}</span>
                  )}
                </div>
              </Field>
            </div>
            <Field label="Destination Address" error={errors.destination}>
              <input
                style={inputStyle(errors.destination)}
                name="destination"
                placeholder="Full address where you'll be staying"
                value={form.destination}
                onChange={handleChange}
                maxLength={200}
              />
            </Field>
            <Field label={`Reason for Leave (${form.reason.length}/500)`} error={errors.reason}>
              <textarea
                style={{ ...inputStyle(errors.reason), minHeight: 100, resize: "vertical", lineHeight: 1.6 }}
                name="reason"
                placeholder="Describe your reason in detail (minimum 20 characters)..."
                value={form.reason}
                onChange={handleChange}
                maxLength={500}
              />
            </Field>
          </Section>

          {/* Guardian */}
          <Section title="Parent / Guardian Information">
            <div style={styles.grid2}>
              <Field label="Guardian Name" error={errors.parentName}>
                <input
                  style={inputStyle(errors.parentName)}
                  name="parentName"
                  placeholder="Full name"
                  value={form.parentName}
                  onChange={handleChange}
                  maxLength={80}
                />
              </Field>
              <Field label="Guardian Phone" error={errors.parentPhone}>
                <input
                  style={inputStyle(errors.parentPhone)}
                  name="parentPhone"
                  type="tel"
                  placeholder="+91 9876543210"
                  value={form.parentPhone}
                  onChange={handleChange}
                  maxLength={15}
                />
              </Field>
            </div>
          </Section>

          <div style={styles.formActions}>
            <button type="submit" style={styles.btnPrimary} disabled={loading}>
              {loading ? "Submitting..." : "Submit Application"}
            </button>
            <button
              type="button"
              style={styles.btnGhost}
              onClick={() => { setForm(initialForm); setErrors({}); }}
            >
              Clear form
            </button>
          </div>
        </form>
      </div>

      {toast && (
        <div style={{ ...styles.toast, ...(toast.type === "error" ? styles.toastError : styles.toastSuccess) }}>
          {toast.type === "success" ? "✓" : "✕"} {toast.msg}
        </div>
      )}
    </div>
  );
}

/* ── Sub-components ───────────────────────────────────────────────────────── */

function Section({ title, children }) {
  return (
    <div style={styles.section}>
      <h2 style={styles.sectionTitle}>{title}</h2>
      <div style={styles.sectionBody}>{children}</div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div style={styles.field} data-field className={error ? "error" : ""}>
      <label style={styles.label}>{label}</label>
      {children}
      {error && <span style={styles.errMsg}>⚠ {error}</span>}
    </div>
  );
}

/* ── Styles ───────────────────────────────────────────────────────────────── */

const inputStyle = (err) => ({
  width: "100%",
  padding: "10px 14px",
  fontSize: 14,
  fontFamily: "inherit",
  background: "#fff",
  border: `1.5px solid ${err ? "#E24B4A" : "#e2e8f0"}`,
  borderRadius: 8,
  color: "#1a202c",
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color .15s, box-shadow .15s",
  boxShadow: err ? "0 0 0 3px #E24B4A18" : "none",
  appearance: "none",
  WebkitAppearance: "none",
});

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f7f8fc",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    padding: "2rem 1rem",
    color: "#1a202c",
  },
  container: {
    maxWidth: 720,
    margin: "0 auto",
  },
  pageHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: 16,
    marginBottom: "2rem",
  },
  headerIcon: {
    fontSize: 32,
    lineHeight: 1,
    marginTop: 2,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 700,
    margin: 0,
    letterSpacing: "-0.02em",
    color: "#0f172a",
  },
  pageSubtitle: {
    fontSize: 13,
    color: "#64748b",
    margin: "4px 0 0",
  },
  section: {
    background: "#fff",
    border: "1px solid #e8edf3",
    borderRadius: 12,
    marginBottom: "1.25rem",
    overflow: "hidden",
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: "0.07em",
    textTransform: "uppercase",
    color: "#64748b",
    padding: "14px 20px",
    borderBottom: "1px solid #f1f5f9",
    margin: 0,
    background: "#fafbfd",
  },
  sectionBody: {
    padding: "1.25rem 1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "1rem",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
  },
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: "#475569",
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  },
  errMsg: {
    fontSize: 12,
    color: "#E24B4A",
    marginTop: 2,
  },
  daysBadge: {
    position: "absolute",
    right: 12,
    top: "50%",
    transform: "translateY(-50%)",
    fontSize: 11,
    fontWeight: 600,
    background: "#E1F5EE",
    color: "#0F6E56",
    padding: "2px 8px",
    borderRadius: 20,
    pointerEvents: "none",
  },
  formActions: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    marginTop: "0.5rem",
    paddingBottom: "2rem",
  },
  btnPrimary: {
    background: "#1D9E75",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "11px 28px",
    fontSize: 14,
    fontWeight: 600,
    fontFamily: "inherit",
    cursor: "pointer",
    transition: "background .15s, transform .1s",
  },
  btnGhost: {
    background: "none",
    border: "none",
    color: "#94a3b8",
    fontSize: 13,
    fontFamily: "inherit",
    cursor: "pointer",
    padding: "4px 0",
  },
  toast: {
    position: "fixed",
    bottom: 24,
    right: 24,
    padding: "12px 20px",
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 500,
    fontFamily: "inherit",
    zIndex: 9999,
    boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
    display: "flex",
    alignItems: "center",
    gap: 8,
    animation: "slideUp .25s ease",
  },
  toastSuccess: {
    background: "#E1F5EE",
    color: "#0F6E56",
    border: "1px solid #9FE1CB",
  },
  toastError: {
    background: "#FCEBEB",
    color: "#A32D2D",
    border: "1px solid #F7C1C1",
  },
};