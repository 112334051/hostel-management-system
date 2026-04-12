import React, { useEffect, useState } from "react";
import axios from "axios";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("info");
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [form, setForm] = useState({ name: "", email: "" });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [pwdErrors, setPwdErrors] = useState({});
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(t);
    }
  }, [toast]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const storedUser = JSON.parse(localStorage.getItem("user"));
      if (!storedUser) {
        showToast("Please login first", "error");
        return;
      }
      const userId = storedUser.id || storedUser._id;
      const res = await axios.get(`http://localhost:5000/api/user/${userId}`);
      setUser(res.data);
      setForm({ name: res.data.name, email: res.data.email });
    } catch (err) {
      console.error(err);
      showToast("Error fetching profile", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    try {
      setSaving(true);
      const storedUser = JSON.parse(localStorage.getItem("user"));
      const userId = storedUser.id || storedUser._id;
      const res = await axios.put(`http://localhost:5000/api/user/${userId}`, form);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setUser(res.data.user);
      setForm({ name: res.data.user.name, email: res.data.user.email });
      setEditMode(false);
      showToast("Profile updated successfully");
    } catch (err) {
      console.error(err);
      showToast("Error updating profile", "error");
    } finally {
      setSaving(false);
    }
  };

  const validatePassword = () => {
    const errors = {};
    if (!passwordForm.currentPassword) errors.currentPassword = "Required";
    if (!passwordForm.newPassword) errors.newPassword = "Required";
    else if (passwordForm.newPassword.length < 6)
      errors.newPassword = "Minimum 6 characters";
    if (!passwordForm.confirmPassword) errors.confirmPassword = "Required";
    else if (passwordForm.newPassword !== passwordForm.confirmPassword)
      errors.confirmPassword = "Passwords do not match";
    return errors;
  };

  const handlePasswordChange = async () => {
    const errors = validatePassword();
    if (Object.keys(errors).length > 0) {
      setPwdErrors(errors);
      return;
    }
    try {
      setSaving(true);
      const storedUser = JSON.parse(localStorage.getItem("user"));
      const userId = storedUser.id || storedUser._id;
      await axios.put(`http://localhost:5000/api/user/${userId}/change-password`, {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPwdErrors({});
      showToast("Password changed successfully");
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || "Error changing password";
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleShow = (field) => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const getInitials = (name) =>
    name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?";

  const getRoleBadgeColor = (role) => {
    const colors = {
      admin: { bg: "#fef3c7", text: "#92400e", dot: "#f59e0b" },
      warden: { bg: "#ede9fe", text: "#5b21b6", dot: "#8b5cf6" },
      student: { bg: "#d1fae5", text: "#065f46", dot: "#10b981" },
    };
    return colors[role] || colors.student;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#f0f4f8",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      padding: "40px 20px",
      display: "flex",
      justifyContent: "center",
      alignItems: "flex-start",
    },
    wrapper: {
      width: "100%",
      maxWidth: "780px",
    },
    toast: (type) => ({
      position: "fixed",
      top: "24px",
      right: "24px",
      zIndex: 9999,
      background: type === "success" ? "#0f172a" : "#dc2626",
      color: "#fff",
      padding: "14px 22px",
      borderRadius: "12px",
      fontSize: "14px",
      fontWeight: "500",
      boxShadow: "0 8px 30px rgba(0,0,0,0.18)",
      display: "flex",
      alignItems: "center",
      gap: "10px",
      animation: "slideIn 0.3s ease",
    }),
    card: {
      background: "#ffffff",
      borderRadius: "20px",
      boxShadow: "0 4px 24px rgba(0,0,0,0.07)",
      overflow: "hidden",
    },
    header: {
      background: "linear-gradient(135deg, #1e293b 0%, #334155 100%)",
      padding: "40px 36px 28px",
      position: "relative",
    },
    headerOverlay: {
      position: "absolute",
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundImage: "radial-gradient(circle at 80% 20%, rgba(99,102,241,0.15) 0%, transparent 50%)",
      pointerEvents: "none",
    },
    avatarRow: {
      display: "flex",
      alignItems: "center",
      gap: "20px",
      position: "relative",
    },
    avatar: {
      width: "72px",
      height: "72px",
      borderRadius: "50%",
      background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "26px",
      fontWeight: "700",
      color: "#fff",
      flexShrink: 0,
      border: "3px solid rgba(255,255,255,0.15)",
      letterSpacing: "1px",
    },
    headerName: {
      fontSize: "22px",
      fontWeight: "700",
      color: "#f8fafc",
      margin: 0,
      letterSpacing: "-0.3px",
    },
    headerEmail: {
      fontSize: "13px",
      color: "#94a3b8",
      margin: "4px 0 0",
    },
    roleBadge: (role) => {
      const c = getRoleBadgeColor(role);
      return {
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        background: "rgba(255,255,255,0.1)",
        color: "#e2e8f0",
        padding: "4px 12px",
        borderRadius: "100px",
        fontSize: "12px",
        fontWeight: "600",
        marginTop: "8px",
        textTransform: "capitalize",
        border: "1px solid rgba(255,255,255,0.12)",
      };
    },
    roleDot: (role) => ({
      width: "7px",
      height: "7px",
      borderRadius: "50%",
      background: getRoleBadgeColor(role).dot,
    }),
    tabs: {
      display: "flex",
      borderBottom: "1px solid #e2e8f0",
      background: "#fff",
    },
    tab: (active) => ({
      flex: 1,
      padding: "16px",
      textAlign: "center",
      fontSize: "13.5px",
      fontWeight: "600",
      cursor: "pointer",
      color: active ? "#6366f1" : "#64748b",
      borderTop: "none",
      borderLeft: "none",
      borderRight: "none",
      borderBottom: active ? "2px solid #6366f1" : "2px solid transparent",
      transition: "all 0.2s",
      background: "none",
      letterSpacing: "0.2px",
    }),
    body: {
      padding: "32px 36px",
    },
    section: {
      marginBottom: "28px",
    },
    sectionTitle: {
      fontSize: "11px",
      fontWeight: "700",
      color: "#94a3b8",
      letterSpacing: "1.2px",
      textTransform: "uppercase",
      marginBottom: "16px",
    },
    infoGrid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "12px",
    },
    infoItem: {
      background: "#f8fafc",
      borderRadius: "12px",
      padding: "14px 18px",
      border: "1px solid #e8edf2",
    },
    infoLabel: {
      fontSize: "11px",
      fontWeight: "600",
      color: "#94a3b8",
      textTransform: "uppercase",
      letterSpacing: "0.8px",
      marginBottom: "6px",
    },
    infoValue: {
      fontSize: "14px",
      fontWeight: "600",
      color: "#1e293b",
    },
    label: {
      display: "block",
      fontSize: "12px",
      fontWeight: "600",
      color: "#64748b",
      marginBottom: "6px",
      letterSpacing: "0.3px",
    },
    input: (hasError) => ({
      width: "100%",
      padding: "11px 14px",
      borderRadius: "10px",
      border: `1.5px solid ${hasError ? "#ef4444" : "#e2e8f0"}`,
      fontSize: "14px",
      color: "#1e293b",
      background: "#f8fafc",
      outline: "none",
      boxSizing: "border-box",
      transition: "border 0.2s",
      fontFamily: "inherit",
    }),
    inputWrapper: {
      position: "relative",
    },
    eyeBtn: {
      position: "absolute",
      right: "12px",
      top: "50%",
      transform: "translateY(-50%)",
      background: "none",
      border: "none",
      cursor: "pointer",
      color: "#94a3b8",
      padding: "2px",
      fontSize: "16px",
      lineHeight: 1,
    },
    errorMsg: {
      fontSize: "12px",
      color: "#ef4444",
      marginTop: "4px",
      fontWeight: "500",
    },
    fieldGroup: {
      marginBottom: "16px",
    },
    btnRow: {
      display: "flex",
      gap: "10px",
      marginTop: "24px",
    },
    btnPrimary: {
      flex: 1,
      padding: "12px",
      background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
      color: "#fff",
      border: "none",
      borderRadius: "10px",
      fontSize: "14px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "opacity 0.2s",
      fontFamily: "inherit",
    },
    btnSecondary: {
      flex: 1,
      padding: "12px",
      background: "#f1f5f9",
      color: "#475569",
      border: "none",
      borderRadius: "10px",
      fontSize: "14px",
      fontWeight: "600",
      cursor: "pointer",
      fontFamily: "inherit",
    },
    btnDanger: {
      flex: 1,
      padding: "12px",
      background: "#fef2f2",
      color: "#dc2626",
      border: "1.5px solid #fecaca",
      borderRadius: "10px",
      fontSize: "14px",
      fontWeight: "600",
      cursor: "pointer",
      fontFamily: "inherit",
    },
    divider: {
      height: "1px",
      background: "#e8edf2",
      margin: "24px 0",
    },
    strengthBar: (strength) => {
      const colors = ["#e2e8f0", "#ef4444", "#f59e0b", "#10b981", "#6366f1"];
      return {
        height: "4px",
        borderRadius: "2px",
        background: colors[strength] || "#e2e8f0",
        width: `${(strength / 4) * 100}%`,
        transition: "width 0.3s, background 0.3s",
      };
    },
    strengthTrack: {
      height: "4px",
      background: "#e2e8f0",
      borderRadius: "2px",
      marginTop: "8px",
      overflow: "hidden",
    },
    strengthLabel: (strength) => {
      const labels = ["", "Weak", "Fair", "Good", "Strong"];
      const colors = ["", "#ef4444", "#f59e0b", "#10b981", "#6366f1"];
      return {
        fontSize: "11px",
        fontWeight: "600",
        color: colors[strength] || "#94a3b8",
        marginTop: "4px",
        textAlign: "right",
      };
    },
  };

  const getPasswordStrength = (pwd) => {
    if (!pwd) return 0;
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
    if (/\d/.test(pwd) && /[^a-zA-Z0-9]/.test(pwd)) score++;
    return score;
  };

  const strength = getPasswordStrength(passwordForm.newPassword);
  const strengthLabels = ["", "Weak", "Fair", "Good", "Strong"];

  if (loading) {
    return (
      <div style={{ ...styles.page, justifyContent: "center", alignItems: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{
            width: "44px", height: "44px", borderRadius: "50%",
            border: "3px solid #e2e8f0", borderTopColor: "#6366f1",
            animation: "spin 0.8s linear infinite", margin: "0 auto 16px"
          }} />
          <p style={{ color: "#64748b", fontFamily: "DM Sans, sans-serif", fontSize: "14px" }}>
            Loading profile…
          </p>
        </div>
        <style>{`
          @keyframes spin { to { transform: rotate(360deg); } }
          @keyframes slideIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }
        `}</style>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div style={styles.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes slideIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }
        input:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }
        button:hover { opacity: 0.9; }
        * { box-sizing: border-box; }
      `}</style>

      {toast && (
        <div style={styles.toast(toast.type)}>
          <span>{toast.type === "success" ? "✓" : "✕"}</span>
          {toast.message}
        </div>
      )}

      <div style={styles.wrapper}>
        <div style={styles.card}>

          {/* ── Header ── */}
          <div style={styles.header}>
            <div style={styles.headerOverlay} />
            <div style={styles.avatarRow}>
              <div style={styles.avatar}>{getInitials(user.name)}</div>
              <div>
                <p style={styles.headerName}>{user.name}</p>
                <p style={styles.headerEmail}>{user.email}</p>
                <div style={styles.roleBadge(user.role)}>
                  <span style={styles.roleDot(user.role)} />
                  {user.role}
                </div>
              </div>
            </div>
          </div>

          {/* ── Tabs ── */}
          <div style={styles.tabs}>
            {["info", "edit", "password"].map((tab) => (
              <button
                key={tab}
                style={styles.tab(activeTab === tab)}
                onClick={() => { setActiveTab(tab); setEditMode(false); }}
              >
                {tab === "info" ? "👤 Details" : tab === "edit" ? "✏️ Edit Profile" : "🔒 Password"}
              </button>
            ))}
          </div>

          {/* ── Body ── */}
          <div style={styles.body}>

            {/* ────── INFO TAB ────── */}
            {activeTab === "info" && (
              <>
                <div style={styles.section}>
                  <p style={styles.sectionTitle}>Account Information</p>
                  <div style={styles.infoGrid}>
                    <div style={styles.infoItem}>
                      <p style={styles.infoLabel}>Full Name</p>
                      <p style={styles.infoValue}>{user.name}</p>
                    </div>
                    <div style={styles.infoItem}>
                      <p style={styles.infoLabel}>Email Address</p>
                      <p style={styles.infoValue}>{user.email}</p>
                    </div>
                    <div style={styles.infoItem}>
                      <p style={styles.infoLabel}>Role</p>
                      <p style={{ ...styles.infoValue, textTransform: "capitalize" }}>{user.role}</p>
                    </div>
                    <div style={styles.infoItem}>
                      <p style={styles.infoLabel}>User ID</p>
                      <p style={{ ...styles.infoValue, fontSize: "12px", fontFamily: "monospace", color: "#64748b" }}>
                        {user._id}
                      </p>
                    </div>
                  </div>
                </div>

                <div style={styles.divider} />

                <div style={styles.section}>
                  <p style={styles.sectionTitle}>Activity</p>
                  <div style={styles.infoGrid}>
                    <div style={styles.infoItem}>
                      <p style={styles.infoLabel}>Member Since</p>
                      <p style={styles.infoValue}>{formatDate(user.createdAt)}</p>
                    </div>
                    <div style={styles.infoItem}>
                      <p style={styles.infoLabel}>Last Updated</p>
                      <p style={styles.infoValue}>{formatDate(user.updatedAt)}</p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ────── EDIT TAB ────── */}
            {activeTab === "edit" && (
              <>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    style={styles.input(false)}
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                  />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    style={styles.input(false)}
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                  />
                </div>

                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Role</label>
                  <div style={{ ...styles.input(false), color: "#64748b", cursor: "not-allowed", textTransform: "capitalize" }}>
                    {user.role}
                  </div>
                </div>

                <div style={styles.btnRow}>
                  <button style={styles.btnPrimary} onClick={handleUpdate} disabled={saving}>
                    {saving ? "Saving…" : "Save Changes"}
                  </button>
                  <button style={styles.btnSecondary} onClick={() => {
                    setForm({ name: user.name, email: user.email });
                  }}>
                    Reset
                  </button>
                </div>
              </>
            )}

            {/* ────── PASSWORD TAB ────── */}
            {activeTab === "password" && (
              <>
                <div style={{
                  background: "#f0f4ff",
                  borderRadius: "10px",
                  padding: "12px 16px",
                  marginBottom: "24px",
                  border: "1px solid #c7d2fe",
                  fontSize: "13px",
                  color: "#4338ca",
                  fontWeight: "500",
                }}>
                  ℹ️ Use a strong password with uppercase, lowercase, numbers, and symbols.
                </div>

                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Current Password</label>
                  <div style={styles.inputWrapper}>
                    <input
                      type={showPasswords.current ? "text" : "password"}
                      style={{ ...styles.input(!!pwdErrors.currentPassword), paddingRight: "40px" }}
                      value={passwordForm.currentPassword}
                      onChange={(e) => {
                        setPasswordForm({ ...passwordForm, currentPassword: e.target.value });
                        if (pwdErrors.currentPassword) setPwdErrors({ ...pwdErrors, currentPassword: "" });
                      }}
                      placeholder="Enter current password"
                    />
                    <button style={styles.eyeBtn} onClick={() => toggleShow("current")}>
                      {showPasswords.current ? "🙈" : "👁️"}
                    </button>
                  </div>
                  {pwdErrors.currentPassword && <p style={styles.errorMsg}>{pwdErrors.currentPassword}</p>}
                </div>

                <div style={styles.fieldGroup}>
                  <label style={styles.label}>New Password</label>
                  <div style={styles.inputWrapper}>
                    <input
                      type={showPasswords.new ? "text" : "password"}
                      style={{ ...styles.input(!!pwdErrors.newPassword), paddingRight: "40px" }}
                      value={passwordForm.newPassword}
                      onChange={(e) => {
                        setPasswordForm({ ...passwordForm, newPassword: e.target.value });
                        if (pwdErrors.newPassword) setPwdErrors({ ...pwdErrors, newPassword: "" });
                      }}
                      placeholder="Enter new password"
                    />
                    <button style={styles.eyeBtn} onClick={() => toggleShow("new")}>
                      {showPasswords.new ? "🙈" : "👁️"}
                    </button>
                  </div>
                  {passwordForm.newPassword && (
                    <>
                      <div style={styles.strengthTrack}>
                        <div style={styles.strengthBar(strength)} />
                      </div>
                      <p style={styles.strengthLabel(strength)}>{strengthLabels[strength]}</p>
                    </>
                  )}
                  {pwdErrors.newPassword && <p style={styles.errorMsg}>{pwdErrors.newPassword}</p>}
                </div>

                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Confirm New Password</label>
                  <div style={styles.inputWrapper}>
                    <input
                      type={showPasswords.confirm ? "text" : "password"}
                      style={{ ...styles.input(!!pwdErrors.confirmPassword), paddingRight: "40px" }}
                      value={passwordForm.confirmPassword}
                      onChange={(e) => {
                        setPasswordForm({ ...passwordForm, confirmPassword: e.target.value });
                        if (pwdErrors.confirmPassword) setPwdErrors({ ...pwdErrors, confirmPassword: "" });
                      }}
                      placeholder="Confirm new password"
                    />
                    <button style={styles.eyeBtn} onClick={() => toggleShow("confirm")}>
                      {showPasswords.confirm ? "🙈" : "👁️"}
                    </button>
                  </div>
                  {passwordForm.confirmPassword && passwordForm.newPassword === passwordForm.confirmPassword && (
                    <p style={{ fontSize: "12px", color: "#10b981", marginTop: "4px", fontWeight: "600" }}>✓ Passwords match</p>
                  )}
                  {pwdErrors.confirmPassword && <p style={styles.errorMsg}>{pwdErrors.confirmPassword}</p>}
                </div>

                <div style={styles.btnRow}>
                  <button style={styles.btnPrimary} onClick={handlePasswordChange} disabled={saving}>
                    {saving ? "Updating…" : "Update Password"}
                  </button>
                  <button style={styles.btnDanger} onClick={() => {
                    setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
                    setPwdErrors({});
                  }}>
                    Clear
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <p style={{ textAlign: "center", fontSize: "12px", color: "#94a3b8", marginTop: "20px" }}>
          Hostel Management System · {user.role} account
        </p>
      </div>
    </div>
  );
};

export default Profile;