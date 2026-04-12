import React, { useState } from "react";
import axios from "axios";

const DEPARTMENTS = [
  "Computer Science & Engineering",
  "Information Technology",
  "Electronics & Communication",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Biotechnology",
  "Mathematics & Computing",
  "Physics",
];

const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year"];

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600&display=swap');
  .am-overlay {
    display: none; position: fixed; inset: 0; z-index: 9999;
    background: rgba(7,8,15,0.82); backdrop-filter: blur(6px);
    align-items: center; justify-content: center;
    font-family: 'Sora', sans-serif; padding: 1rem;
  }
  .am-overlay.active { display: flex; animation: am-fade-in 0.2s ease; }
  @keyframes am-fade-in { from { opacity: 0; } to { opacity: 1; } }
  .am-card {
    background: #0d0f1a; border: 1px solid rgba(255,255,255,0.08);
    border-radius: 20px; width: 100%; max-width: 480px; max-height: 90vh;
    overflow-y: auto; padding: 2rem; position: relative;
    animation: am-slide-up 0.25s ease; scrollbar-width: none;
  }
  .am-card::-webkit-scrollbar { display: none; }
  @keyframes am-slide-up {
    from { transform: translateY(24px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  .am-close {
    position: absolute; top: 1rem; right: 1.1rem;
    background: rgba(255,255,255,0.06); border: none;
    color: rgba(255,255,255,0.5); width: 30px; height: 30px;
    border-radius: 50%; cursor: pointer; font-size: 16px;
    display: flex; align-items: center; justify-content: center;
    transition: background 0.15s, color 0.15s;
  }
  .am-close:hover { background: rgba(255,255,255,0.12); color: #fff; }
  .am-logo { display: flex; align-items: center; gap: 10px; margin-bottom: 1.5rem; }
  .am-logo-icon {
    width: 36px; height: 36px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    border-radius: 10px; display: flex; align-items: center; justify-content: center;
  }
  .am-logo-icon svg { width: 18px; height: 18px; fill: white; }
  .am-logo-name { font-size: 15px; font-weight: 600; color: #fff; }
  .am-logo-name span { color: #818cf8; }
  .am-heading { font-size: 22px; font-weight: 600; color: #fff; margin: 0 0 4px; letter-spacing: -0.3px; }
  .am-subheading { font-size: 13px; color: rgba(255,255,255,0.4); margin: 0 0 1.75rem; }
  .am-section-label {
    font-size: 10.5px; font-weight: 600; letter-spacing: 1.2px;
    text-transform: uppercase; color: rgba(255,255,255,0.25);
    margin: 1.25rem 0 0.75rem; display: flex; align-items: center; gap: 8px;
  }
  .am-section-label::after { content: ''; flex: 1; height: 1px; background: rgba(255,255,255,0.07); }
  .am-field { margin-bottom: 12px; }
  .am-label { display: block; font-size: 12px; font-weight: 500; color: rgba(255,255,255,0.45); margin-bottom: 6px; }
  .am-input, .am-select {
    width: 100%; background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.09); border-radius: 10px;
    padding: 10px 14px; font-size: 14px; font-family: 'Sora', sans-serif;
    color: #fff; outline: none; transition: border-color 0.15s, background 0.15s;
    box-sizing: border-box; appearance: none;
  }
  .am-input::placeholder { color: rgba(255,255,255,0.2); }
  .am-input:focus, .am-select:focus {
    border-color: rgba(99,102,241,0.6); background: rgba(99,102,241,0.05);
  }
  .am-select {
    cursor: pointer;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.3)' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 14px center; padding-right: 36px;
  }
  .am-select option { background: #1a1c2e; color: #fff; }
  .am-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .am-phone-wrapper { display: flex; gap: 8px; }
  .am-phone-prefix {
    background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.09);
    border-radius: 10px; padding: 10px 12px; font-size: 14px;
    color: rgba(255,255,255,0.5); white-space: nowrap; font-family: 'Sora', sans-serif;
  }
  .am-strength-bar { display: flex; gap: 4px; margin-top: 6px; }
  .am-strength-segment { flex: 1; height: 3px; border-radius: 2px; background: rgba(255,255,255,0.08); transition: background 0.3s; }
  .am-strength-segment.weak { background: #ef4444; }
  .am-strength-segment.medium { background: #f59e0b; }
  .am-strength-segment.strong { background: #10b981; }
  .am-strength-text { font-size: 11px; margin-top: 5px; color: rgba(255,255,255,0.3); }
  .am-checkbox-row { display: flex; align-items: flex-start; gap: 10px; margin: 1rem 0; }
  .am-checkbox { width: 16px; height: 16px; margin-top: 2px; accent-color: #6366f1; cursor: pointer; flex-shrink: 0; }
  .am-checkbox-label { font-size: 12.5px; color: rgba(255,255,255,0.35); line-height: 1.5; }
  .am-checkbox-label a { color: #818cf8; text-decoration: none; }
  .am-submit {
    width: 100%; padding: 12px; border: none; border-radius: 11px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    color: #fff; font-size: 14px; font-weight: 600; font-family: 'Sora', sans-serif;
    cursor: pointer; transition: opacity 0.15s, transform 0.1s; letter-spacing: 0.2px; margin-top: 0.25rem;
  }
  .am-submit:hover { opacity: 0.9; }
  .am-submit:active { transform: scale(0.98); }
  .am-submit:disabled { opacity: 0.4; cursor: not-allowed; }
  .am-footer-text { text-align: center; font-size: 13px; color: rgba(255,255,255,0.3); margin-top: 1.25rem; }
  .am-footer-text button {
    background: none; border: none; color: #818cf8; cursor: pointer;
    font-family: 'Sora', sans-serif; font-size: 13px; padding: 0;
  }
  .am-footer-text button:hover { color: #c7d2fe; }
  .am-toast {
    border-radius: 10px; padding: 10px 14px; font-size: 13px;
    margin-bottom: 1rem; display: flex; align-items: center; gap: 8px;
  }
  .am-toast.error { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.2); color: #fca5a5; }
  .am-toast.success { background: rgba(16,185,129,0.1); border: 1px solid rgba(16,185,129,0.2); color: #6ee7b7; }
  @keyframes am-spin { to { transform: rotate(360deg); } }
  .am-spinner {
    width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3);
    border-top-color: white; border-radius: 50%; display: inline-block;
    animation: am-spin 0.6s linear infinite; margin-right: 6px; vertical-align: middle;
  }
`;

const BedIcon = () => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 19v-8.5C3 9.12 4.12 8 5.5 8H18c1.38 0 2.5 1.12 2.5 2.5V19h-2v-2H5v2H3zm4-7h10V10.5C17 9.67 16.33 9 15.5 9h-7C7.67 9 7 9.67 7 10.5V12zm-3 5h16v-4H4v4z" />
  </svg>
);

const getPasswordStrength = (password) => {
  if (!password) return { level: 0, label: "" };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 1) return { level: 1, label: "Weak" };
  if (score <= 2) return { level: 2, label: "Fair" };
  if (score <= 3) return { level: 3, label: "Good" };
  return { level: 4, label: "Strong" };
};

const strengthClass = (segIndex, level) => {
  if (segIndex > level) return "";
  if (level === 1) return "weak";
  if (level === 2) return "medium";
  return "strong";
};

const Logo = () => (
  <div className="am-logo">
    <div className="am-logo-icon"><BedIcon /></div>
    <span className="am-logo-name">Hostel<span>MS</span></span>
  </div>
);

/**
 * AuthModal — controlled entirely by parent via props.
 * No internal trigger buttons. Works with the Navbar below.
 *
 * Props:
 *   activeModal — "login" | "signup" | null
 *   onClose     — () => void
 *   onSwitch    — (mode: "login" | "signup") => void
 *
 * Wire-up in App.jsx:
 *   const [modal, setModal] = useState(null);
 *   <Navbar onOpenModal={setModal} />
 *   <AuthModal activeModal={modal} onClose={() => setModal(null)} onSwitch={setModal} />
 */
const AuthModel = ({ activeModal, onClose, onSwitch }) => {
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState({
    name: "", email: "", password: "", phone: "",
    rollNumber: "", department: "", year: "", gender: "", roomPreference: "",
  });

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const handleClose = () => { setToast(null); setLoading(false); onClose(); };
  const handleSwitch = (mode) => { setToast(null); onSwitch(mode); };
  const handleLoginChange = (e) => setLoginForm({ ...loginForm, [e.target.name]: e.target.value });
  const handleSignupChange = (e) => setSignupForm({ ...signupForm, [e.target.name]: e.target.value });

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email: loginForm.email,
        password: loginForm.password,
      });
      localStorage.setItem("user", JSON.stringify(res.data.user));
      showToast("success", res.data.message || "Login successful!");
      setTimeout(() => { handleClose(); window.location.reload(); }, 1000);
    } catch (err) {
      showToast("error", err.response?.data?.message || "Login failed. Please try again.");
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    if (!agreeTerms) { showToast("error", "Please agree to the Terms & Conditions."); return; }
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/auth/signup", signupForm);
      showToast("success", res.data.message || "Registered successfully!");
      setTimeout(() => {
        setSignupForm({ name: "", email: "", password: "", phone: "", rollNumber: "", department: "", year: "", gender: "", roomPreference: "" });
        setAgreeTerms(false); setLoading(false); setToast(null);
        onSwitch("login");
      }, 1200);
    } catch (err) {
      showToast("error", err.response?.data?.message || "Signup failed. Please try again.");
      setLoading(false);
    }
  };

  const pwStrength = getPasswordStrength(signupForm.password);

  return (
    <>
      <style>{styles}</style>

      {/* LOGIN */}
      <div className={`am-overlay ${activeModal === "login" ? "active" : ""}`}
        onClick={(e) => e.target === e.currentTarget && handleClose()}>
        <div className="am-card">
          <button className="am-close" onClick={handleClose}>✕</button>
          <Logo />
          <h2 className="am-heading">Welcome back</h2>
          <p className="am-subheading">Sign in to your HostelMS account</p>
          {toast && <div className={`am-toast ${toast.type}`}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.message}</div>}
          <div className="am-field">
            <label className="am-label">Email Address</label>
            <input className="am-input" type="email" name="email" placeholder="you@university.edu"
              value={loginForm.email} onChange={handleLoginChange} />
          </div>
          <div className="am-field">
            <label className="am-label">Password</label>
            <input className="am-input" type="password" name="password" placeholder="••••••••"
              value={loginForm.password} onChange={handleLoginChange} />
          </div>
          <div style={{ textAlign: "right", marginBottom: "1.25rem" }}>
            <a href="#" style={{ fontSize: "12.5px", color: "#818cf8", textDecoration: "none" }}>Forgot password?</a>
          </div>
          <button className="am-submit" onClick={handleLogin} disabled={loading}>
            {loading && <span className="am-spinner" />}{loading ? "Signing in…" : "Sign In"}
          </button>
          <p className="am-footer-text">
            New student? <button onClick={() => handleSwitch("signup")}>Create an account</button>
          </p>
        </div>
      </div>

      {/* SIGNUP */}
      <div className={`am-overlay ${activeModal === "signup" ? "active" : ""}`}
        onClick={(e) => e.target === e.currentTarget && handleClose()}>
        <div className="am-card">
          <button className="am-close" onClick={handleClose}>✕</button>
          <Logo />
          <h2 className="am-heading">Create account</h2>
          <p className="am-subheading">Student registration — fill in your details below</p>
          {toast && <div className={`am-toast ${toast.type}`}>{toast.type === "error" ? "⚠ " : "✓ "}{toast.message}</div>}

          <span className="am-section-label">Personal Info</span>
          <div className="am-row">
            <div className="am-field">
              <label className="am-label">Full Name</label>
              <input className="am-input" name="name" placeholder="Jane Doe"
                value={signupForm.name} onChange={handleSignupChange} />
            </div>
            <div className="am-field">
              <label className="am-label">Gender</label>
              <select className="am-select" name="gender" value={signupForm.gender} onChange={handleSignupChange}>
                <option value="">Select</option>
                <option>Male</option><option>Female</option><option>Prefer not to say</option>
              </select>
            </div>
          </div>
          <div className="am-field">
            <label className="am-label">Phone Number</label>
            <div className="am-phone-wrapper">
              <span className="am-phone-prefix">+91</span>
              <input className="am-input" name="phone" placeholder="9876543210" type="tel" maxLength={10}
                value={signupForm.phone} onChange={handleSignupChange} />
            </div>
          </div>

          <span className="am-section-label">Academic Info</span>
          <div className="am-row">
            <div className="am-field">
              <label className="am-label">Roll Number</label>
              <input className="am-input" name="rollNumber" placeholder="22CS1234"
                value={signupForm.rollNumber} onChange={handleSignupChange} />
            </div>
            <div className="am-field">
              <label className="am-label">Year of Study</label>
              <select className="am-select" name="year" value={signupForm.year} onChange={handleSignupChange}>
                <option value="">Select</option>
                {YEARS.map((y) => <option key={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div className="am-field">
            <label className="am-label">Department</label>
            <select className="am-select" name="department" value={signupForm.department} onChange={handleSignupChange}>
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>

          <span className="am-section-label">Hostel Preferences</span>
          <div className="am-field">
            <label className="am-label">Room Type Preference</label>
            <select className="am-select" name="roomPreference" value={signupForm.roomPreference} onChange={handleSignupChange}>
              <option value="">No preference</option>
              <option value="single">Single Occupancy</option>
              <option value="double">Double Sharing</option>
              <option value="triple">Triple Sharing</option>
            </select>
          </div>

          <span className="am-section-label">Account Credentials</span>
          <div className="am-field">
            <label className="am-label">Email Address</label>
            <input className="am-input" name="email" type="email" placeholder="you@university.edu"
              value={signupForm.email} onChange={handleSignupChange} />
          </div>
          <div className="am-field">
            <label className="am-label">Password</label>
            <input className="am-input" name="password" type="password" placeholder="Create a strong password"
              value={signupForm.password} onChange={handleSignupChange} />
            {signupForm.password && (
              <>
                <div className="am-strength-bar">
                  {[1,2,3,4].map((i) => (
                    <div key={i} className={`am-strength-segment ${strengthClass(i, pwStrength.level)}`} />
                  ))}
                </div>
                <div className="am-strength-text">{pwStrength.label} password</div>
              </>
            )}
          </div>

          <div className="am-checkbox-row">
            <input type="checkbox" className="am-checkbox" id="am-terms"
              checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} />
            <label className="am-checkbox-label" htmlFor="am-terms">
              I agree to the <a href="#">Terms & Conditions</a> and <a href="#">Hostel Rules</a>.
              I confirm the information provided is accurate.
            </label>
          </div>

          <button className="am-submit" onClick={handleSignup} disabled={loading}>
            {loading && <span className="am-spinner" />}{loading ? "Creating account…" : "Create Account"}
          </button>
          <p className="am-footer-text">
            Already registered? <button onClick={() => handleSwitch("login")}>Sign in instead</button>
          </p>
        </div>
      </div>
    </>
  );
};

export default AuthModel;