import React, { useEffect, useState } from "react";
import AuthModal from "./AuthModel"; // adjust path as needed

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap');

  .hms-nav {
    position: sticky;
    top: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 2rem;
    height: 60px;
    background: #0f1117;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    font-family: 'DM Sans', sans-serif;
  }

  .hms-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
  }

  .hms-brand-icon {
    width: 32px;
    height: 32px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .hms-brand-icon svg {
    width: 16px;
    height: 16px;
    fill: white;
  }

  .hms-brand-name {
    font-size: 15px;
    font-weight: 600;
    color: #fff;
    letter-spacing: -0.2px;
  }

  .hms-brand-name span { color: #818cf8; }

  .hms-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .hms-loading {
    font-size: 13px;
    color: rgba(255,255,255,0.35);
    font-style: italic;
  }

  .hms-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 13px;
    border-radius: 7px;
    font-size: 13.5px;
    font-weight: 500;
    text-decoration: none;
    color: rgba(255, 255, 255, 0.65);
    transition: background 0.15s, color 0.15s;
    white-space: nowrap;
  }

  .hms-link:hover {
    background: rgba(255,255,255,0.08);
    color: #fff;
  }

  .hms-link.accent { color: #a5b4fc; }

  .hms-link.accent:hover {
    background: rgba(99,102,241,0.15);
    color: #c7d2fe;
  }

  .hms-divider {
    width: 1px;
    height: 20px;
    background: rgba(255,255,255,0.1);
    margin: 0 4px;
  }

  .hms-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: 7px;
    font-size: 13.5px;
    font-weight: 500;
    border: none;
    cursor: pointer;
    text-decoration: none;
    transition: opacity 0.15s, transform 0.1s;
    font-family: 'DM Sans', sans-serif;
    white-space: nowrap;
  }

  .hms-btn:active { transform: scale(0.97); }

  .hms-btn-ghost {
    background: transparent;
    color: rgba(255,255,255,0.7);
    border: 1px solid rgba(255,255,255,0.15);
  }

  .hms-btn-ghost:hover {
    background: rgba(255,255,255,0.07);
    color: #fff;
    border-color: rgba(255,255,255,0.25);
  }

  .hms-btn-primary {
    background: #6366f1;
    color: #fff;
  }

  .hms-btn-primary:hover { background: #4f46e5; }

  .hms-btn-danger {
    background: transparent;
    color: #f87171;
    border: 1px solid rgba(248,113,113,0.25);
  }

  .hms-btn-danger:hover {
    background: rgba(248,113,113,0.1);
    border-color: rgba(248,113,113,0.4);
  }

  .hms-role-badge {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    padding: 3px 8px;
    border-radius: 5px;
    margin-right: 4px;
  }

  .hms-role-badge.student {
    background: rgba(16,185,129,0.15);
    color: #34d399;
  }

  .hms-role-badge.warden {
    background: rgba(251,191,36,0.15);
    color: #fbbf24;
  }

  .hms-avatar {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 600;
    color: white;
    text-transform: uppercase;
    flex-shrink: 0;
  }
`;

const BedIcon = () => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 19v-8.5C3 9.12 4.12 8 5.5 8H18c1.38 0 2.5 1.12 2.5 2.5V19h-2v-2H5v2H3zm4-7h10V10.5C17 9.67 16.33 9 15.5 9h-7C7.67 9 7 9.67 7 10.5V12zm-3 5h16v-4H4v4z" />
  </svg>
);

const getInitials = (user) => {
  if (!user) return "?";
  if (user.name) return user.name.charAt(0);
  if (user.email) return user.email.charAt(0);
  return user.role.charAt(0);
};

const Navbar = () => {
  const [user, setUser] = useState(undefined);
  const [activeModal, setActiveModal] = useState(null); // 'login' | 'signup' | null

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      setUser(storedUser ? JSON.parse(storedUser) : null);
    } catch {
      setUser(null);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    window.location.href = "/";
  };

  return (
    <>
      <style>{styles}</style>

      <nav className="hms-nav">
        {/* Brand */}
        <a href="/" className="hms-brand">
          <div className="hms-brand-icon"><BedIcon /></div>
          <span className="hms-brand-name">Hostel<span>MS</span></span>
        </a>

        {/* Actions */}
        <div className="hms-actions">

          {/* Loading */}
          {user === undefined && (
            <span className="hms-loading">Loading…</span>
          )}

          {/* Not logged in — buttons open the modal directly */}
          {user === null && (
            <>
              <button
                className="hms-btn hms-btn-ghost"
                onClick={() => setActiveModal("login")}
              >
                Login
              </button>
              <button
                className="hms-btn hms-btn-primary"
                onClick={() => setActiveModal("signup")}
              >
                Sign up
              </button>
            </>
          )}

          {/* Student Navbar */}
          {user && user.role === "student" && (
            <>
              <span className="hms-role-badge student">Student</span>
              <div className="hms-divider" />
              <a href="/apply-leave" className="hms-link">Apply Leave</a>
              <a href="/my-requests" className="hms-link">My Requests</a>
              <a href="/rooms" className="hms-link accent">My Room</a>
              <div className="hms-divider" />
              <a href="/profile" className="hms-link" title="Profile">
                <div className="hms-avatar">{getInitials(user)}</div>
              </a>
              <button className="hms-btn hms-btn-danger" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}

          {/* Warden Navbar */}
          {user && user.role === "warden" && (
            <>
              <span className="hms-role-badge warden">Warden</span>
              <div className="hms-divider" />
              <a href="/leave-requests" className="hms-link">Leave Requests</a>
              <a href="/rooms" className="hms-link accent">Room Allocation</a>
              <div className="hms-divider" />
              <a href="/profile" className="hms-link" title="Profile">
                <div className="hms-avatar">{getInitials(user)}</div>
              </a>
              <button className="hms-btn hms-btn-danger" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}

        </div>
      </nav>

      {/* Modal — rendered here, controlled by Navbar state */}
      <AuthModal
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        onSwitch={(modal) => setActiveModal(modal)}
      />
    </>
  );
};

export default Navbar;