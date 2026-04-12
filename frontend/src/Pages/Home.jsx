import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const STATS = [
  { icon: "🏠", label: "Total Rooms",     value: "240",   sub: "across 6 blocks",      color: "#6366f1" },
  { icon: "👨‍🎓", label: "Students",        value: "1,084", sub: "currently checked in", color: "#0ea5e9" },
  { icon: "🔑", label: "Available Rooms", value: "38",    sub: "ready for allocation",  color: "#10b981" },
  { icon: "⚠️", label: "Pending Issues",  value: "12",    sub: "maintenance requests",  color: "#f59e0b" },
];

const QUICK_LINKS = [
  { icon: "🛏️", label: "Room Allocation", desc: "Assign & manage rooms",     path: "/rooms",       accent: "#6366f1" },
  { icon: "👥", label: "Student Records", desc: "View all student profiles", path: "/students",    accent: "#0ea5e9" },
  { icon: "🔧", label: "Maintenance",     desc: "Log & track complaints",    path: "/maintenance", accent: "#f59e0b" },
  { icon: "💳", label: "Fee Management",  desc: "Dues, receipts & history",  path: "/fees",        accent: "#10b981" },
  { icon: "📋", label: "Leave Requests",  desc: "Approve or reject leaves",  path: "/leaves",      accent: "#8b5cf6" },
  { icon: "📢", label: "Announcements",   desc: "Post notices to students",  path: "/notices",     accent: "#ec4899" },
];

const RECENT_ACTIVITY = [
  { type: "checkin",  text: "Arjun Sharma checked into Room 204",     time: "2 min ago"  },
  { type: "issue",    text: "Fan repair requested — Block C, Rm 118", time: "14 min ago" },
  { type: "leave",    text: "Leave approved for Priya Nair (3 days)",  time: "1 hr ago"   },
  { type: "fee",      text: "Fee paid by Rohit Verma — ₹12,000",       time: "3 hr ago"   },
  { type: "checkout", text: "Meena Das checked out from Room 307",     time: "Yesterday"  },
];

const activityDot   = { checkin: "#10b981", issue: "#f59e0b", leave: "#6366f1", fee: "#0ea5e9", checkout: "#94a3b8" };
const activityLabel = { checkin: "Check-in", issue: "Issue", leave: "Leave", fee: "Payment", checkout: "Checkout" };

export default function Home() {
  const navigate = useNavigate();
  const [user, setUser]       = useState(null);
  const [visible, setVisible] = useState(false);
  const [time, setTime]       = useState(new Date());

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
    const t     = setTimeout(() => setVisible(true), 80);
    const clock = setInterval(() => setTime(new Date()), 1000);
    return () => { clearTimeout(t); clearInterval(clock); };
  }, []);

  const greeting = () => {
    const h = time.getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  const fmt = (d) =>
    d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const fmtTime = (d) =>
    d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  const initials = (name) =>
    name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "U";

  return (
    <div className="home-root">
      {/*
        ─────────────────────────────────────────────────────────
        ALL classes are prefixed "home-" (not "hms-") so they
        never collide with Navbar's "hms-nav", "hms-btn", etc.
        ─────────────────────────────────────────────────────────
      */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap');

        .home-root {
          min-height: 100vh;
          background: #f5f7fa;
          color: #1e293b;
          font-family: 'DM Sans', sans-serif;
          padding-bottom: 60px;
        }

        /* ── HERO ── */
        .home-hero {
          padding: 48px 40px 36px;
          background: #ffffff;
          border-bottom: 1px solid #e8edf3;
          position: relative;
          overflow: hidden;
          opacity: 0;
          transform: translateY(14px);
          transition: opacity 0.5s ease, transform 0.5s ease;
        }
        .home-hero.visible { opacity: 1; transform: translateY(0); }
        .home-hero-bg {
          position: absolute; inset: 0; pointer-events: none;
          background:
            radial-gradient(ellipse 50% 100% at 100% 50%, rgba(99,102,241,0.05) 0%, transparent 70%),
            radial-gradient(ellipse 30% 60%  at 0%   100%, rgba(16,185,129,0.04) 0%, transparent 60%);
        }
        .home-hero-dots {
          position: absolute; inset: 0; pointer-events: none;
          background-image: radial-gradient(#cbd5e1 1px, transparent 1px);
          background-size: 28px 28px;
          opacity: 0.5;
        }
        .home-greeting {
          font-size: 12px; font-weight: 600;
          color: #6366f1; letter-spacing: 1.2px;
          text-transform: uppercase; margin-bottom: 10px;
          position: relative;
        }
        .home-hero-title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(26px, 3.5vw, 40px);
          font-weight: 800; color: #0f172a;
          line-height: 1.1; letter-spacing: -1px;
          margin-bottom: 10px; position: relative;
        }
        .home-hero-title span {
          background: linear-gradient(90deg, #6366f1, #8b5cf6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .home-hero-sub {
          font-size: 15px; color: #64748b;
          position: relative; margin-bottom: 0;
        }
        .home-date-chip {
          display: inline-flex; align-items: center; gap: 8px;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          border-radius: 100px;
          padding: 6px 14px;
          font-size: 12.5px; color: #64748b;
          margin-top: 20px; position: relative;
          font-weight: 500;
        }
        .home-date-chip-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #10b981;
          animation: home-pulse 2s infinite;
        }
        @keyframes home-pulse {
          0%,100% { opacity:1; transform:scale(1); }
          50%      { opacity:0.4; transform:scale(0.75); }
        }

        /* ── CONTENT ── */
        .home-content { padding: 0 40px; max-width: 1280px; margin: 0 auto; }
        .home-section-label {
          font-size: 11px; font-weight: 700; color: #94a3b8;
          text-transform: uppercase; letter-spacing: 1.4px;
          margin-bottom: 14px; margin-top: 36px;
        }

        /* ── STAT CARDS ── */
        .home-stats {
          display: grid; grid-template-columns: repeat(4,1fr); gap: 14px;
          opacity: 0; transform: translateY(18px);
          transition: opacity 0.5s ease 0.12s, transform 0.5s ease 0.12s;
        }
        .home-stats.visible { opacity:1; transform:translateY(0); }
        .home-stat-card {
          background: #ffffff;
          border: 1px solid #e8edf3;
          border-radius: 16px;
          padding: 22px 22px 18px;
          transition: box-shadow 0.2s, transform 0.2s, border-color 0.2s;
          cursor: default;
          position: relative;
          overflow: hidden;
        }
        .home-stat-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          background: var(--stat-accent);
          border-radius: 16px 16px 0 0;
        }
        .home-stat-card:hover {
          box-shadow: 0 8px 28px rgba(0,0,0,0.08);
          transform: translateY(-2px);
          border-color: #cbd5e1;
        }
        .home-stat-icon  { font-size: 22px; margin-bottom: 14px; display: block; }
        .home-stat-value {
          font-family: 'Syne', sans-serif;
          font-size: 28px; font-weight: 700;
          color: #0f172a; line-height: 1; margin-bottom: 4px;
        }
        .home-stat-label { font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 3px; }
        .home-stat-sub   { font-size: 11.5px; color: #94a3b8; }

        /* ── TWO-COL ── */
        .home-two-col {
          display: grid; grid-template-columns: 1fr 340px; gap: 18px;
          opacity: 0; transform: translateY(18px);
          transition: opacity 0.5s ease 0.25s, transform 0.5s ease 0.25s;
        }
        .home-two-col.visible { opacity:1; transform:translateY(0); }

        /* ── QUICK LINKS ── */
        .home-quick-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .home-quick-card {
          background: #ffffff;
          border: 1px solid #e8edf3;
          border-radius: 14px;
          padding: 18px;
          cursor: pointer;
          display: flex; align-items: center; gap: 14px;
          transition: all 0.2s; text-align: left;
        }
        .home-quick-card:hover {
          border-color: var(--qa);
          box-shadow: 0 6px 20px rgba(0,0,0,0.07);
          transform: translateY(-2px);
        }
        .home-quick-icon {
          font-size: 19px;
          width: 42px; height: 42px;
          background: var(--qa-bg);
          border-radius: 11px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          transition: background 0.2s;
        }
        .home-quick-card:hover .home-quick-icon { background: var(--qa-bg-h); }
        .home-quick-label { font-size: 13.5px; font-weight: 600; color: #1e293b; margin-bottom: 2px; }
        .home-quick-desc  { font-size: 12px; color: #94a3b8; }
        .home-quick-arrow {
          margin-left: auto; color: #cbd5e1;
          font-size: 18px; transition: color 0.2s, transform 0.2s;
          align-self: center; flex-shrink: 0;
        }
        .home-quick-card:hover .home-quick-arrow { color: var(--qa); transform: translateX(3px); }

        /* ── ACTIVITY ── */
        .home-activity-card {
          background: #ffffff;
          border: 1px solid #e8edf3;
          border-radius: 16px;
          padding: 22px;
          height: fit-content;
          box-shadow: 0 1px 4px rgba(0,0,0,0.04);
        }
        .home-activity-title {
          font-family: 'Syne', sans-serif;
          font-size: 14.5px; font-weight: 700; color: #0f172a;
          margin-bottom: 18px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .home-activity-badge {
          font-family: 'DM Sans', sans-serif;
          font-size: 11px; font-weight: 600;
          background: #ecfdf5; color: #059669;
          padding: 3px 9px; border-radius: 100px;
          border: 1px solid #d1fae5;
        }
        .home-activity-item {
          display: flex; gap: 10px;
          padding: 10px 0;
          border-bottom: 1px solid #f1f5f9;
        }
        .home-activity-item:last-child { border-bottom: none; padding-bottom: 0; }
        .home-activity-dot {
          width: 8px; height: 8px; border-radius: 50%;
          flex-shrink: 0; margin-top: 4px;
        }
        .home-activity-body { flex: 1; min-width: 0; }
        .home-activity-tag {
          font-size: 10px; font-weight: 700; letter-spacing: 0.6px;
          text-transform: uppercase; margin-bottom: 2px;
        }
        .home-activity-text { font-size: 12.5px; color: #475569; line-height: 1.45; }
        .home-activity-time { font-size: 11px; color: #94a3b8; flex-shrink: 0; margin-top: 2px; white-space: nowrap; }

        /* ── ROLE BANNER ── */
        .home-role-banner {
          margin-top: 18px;
          background: linear-gradient(135deg, #eef2ff, #f5f3ff);
          border: 1px solid #c7d2fe;
          border-radius: 16px;
          padding: 22px 28px;
          display: flex; align-items: center;
          justify-content: space-between; gap: 20px;
          opacity: 0; transform: translateY(18px);
          transition: opacity 0.5s ease 0.38s, transform 0.5s ease 0.38s;
        }
        .home-role-banner.visible { opacity:1; transform:translateY(0); }
        .home-role-banner-left { display: flex; align-items: center; gap: 16px; }
        .home-role-icon {
          font-size: 26px; width: 52px; height: 52px;
          background: #e0e7ff; border-radius: 14px;
          display: flex; align-items: center; justify-content: center;
          border: 1px solid #c7d2fe;
        }
        .home-role-title {
          font-family: 'Syne', sans-serif;
          font-size: 15.5px; font-weight: 700; color: #312e81; margin-bottom: 3px;
        }
        .home-role-sub  { font-size: 13px; color: #6366f1; }
        .home-role-btn {
          padding: 10px 22px; border-radius: 10px; border: none;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: #fff; font-size: 13.5px; font-weight: 600;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          white-space: nowrap;
          box-shadow: 0 3px 10px rgba(99,102,241,0.3);
          transition: opacity 0.2s, transform 0.2s, box-shadow 0.2s;
        }
        .home-role-btn:hover { opacity:0.9; transform:translateY(-1px); box-shadow: 0 6px 18px rgba(99,102,241,0.4); }

        /* ── RESPONSIVE ── */
        @media (max-width: 900px) {
          .home-stats       { grid-template-columns: 1fr 1fr; }
          .home-two-col     { grid-template-columns: 1fr; }
          .home-hero        { padding: 36px 20px 28px; }
          .home-content     { padding: 0 20px; }
          .home-role-banner { flex-direction: column; align-items: flex-start; }
        }
        @media (max-width: 540px) {
          .home-stats      { grid-template-columns: 1fr; }
          .home-quick-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* ── HERO ── */}
      <div className={`home-hero${visible ? " visible" : ""}`}>
        <div className="home-hero-bg" />
        <div className="home-hero-dots" />
        <p className="home-greeting">{greeting()}</p>
        <h1 className="home-hero-title">
          Welcome back, <span>{user?.name?.split(" ")[0] || "Admin"}</span>
        </h1>
        <p className="home-hero-sub">Here's what's happening at your hostel today.</p>
        <div className="home-date-chip">
          <span className="home-date-chip-dot" />
          {fmt(time)} &nbsp;·&nbsp;{" "}
          {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "Admin"} Dashboard
        </div>
      </div>

      {/* ── MAIN ── */}
      <div className="home-content">

        {/* Stats */}
        <p className="home-section-label">Overview</p>
        <div className={`home-stats${visible ? " visible" : ""}`}>
          {STATS.map((s) => (
            <div
              className="home-stat-card"
              key={s.label}
              style={{ "--stat-accent": s.color }}
            >
              <span className="home-stat-icon">{s.icon}</span>
              <div className="home-stat-value">{s.value}</div>
              <div className="home-stat-label">{s.label}</div>
              <div className="home-stat-sub">{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Quick Links + Activity */}
        <p className="home-section-label" style={{ marginTop: 36 }}>Quick Access</p>
        <div className={`home-two-col${visible ? " visible" : ""}`}>

          <div className="home-quick-grid">
            {QUICK_LINKS.map((q) => (
              <button
                className="home-quick-card"
                key={q.label}
                onClick={() => navigate(q.path)}
                style={{
                  "--qa":     q.accent,
                  "--qa-bg":  q.accent + "18",
                  "--qa-bg-h": q.accent + "28",
                }}
              >
                <div className="home-quick-icon">{q.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="home-quick-label">{q.label}</div>
                  <div className="home-quick-desc">{q.desc}</div>
                </div>
                <span className="home-quick-arrow">›</span>
              </button>
            ))}
          </div>

          <div className="home-activity-card">
            <div className="home-activity-title">
              Recent Activity
              <span className="home-activity-badge">● Live</span>
            </div>
            {RECENT_ACTIVITY.map((a, i) => (
              <div className="home-activity-item" key={i}>
                <div className="home-activity-dot" style={{ background: activityDot[a.type] }} />
                <div className="home-activity-body">
                  <div className="home-activity-tag" style={{ color: activityDot[a.type] }}>
                    {activityLabel[a.type]}
                  </div>
                  <div className="home-activity-text">{a.text}</div>
                </div>
                <div className="home-activity-time">{a.time}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Role Banner */}
        <div className={`home-role-banner${visible ? " visible" : ""}`}>
          <div className="home-role-banner-left">
            <div className="home-role-icon">
              {user?.role === "admin" ? "⚙️" : user?.role === "warden" ? "🏛️" : "🎓"}
            </div>
            <div>
              <div className="home-role-title">
                {user?.role === "admin"
                  ? "Administrator Access"
                  : user?.role === "warden"
                  ? "Warden Dashboard"
                  : "Student Portal"}
              </div>
              <div className="home-role-sub">
                {user?.role === "admin"
                  ? "Full control over rooms, students, wardens and system settings."
                  : user?.role === "warden"
                  ? "Manage your assigned block, complaints, and leave approvals."
                  : "View your room details, fee status and raise complaints."}
              </div>
            </div>
          </div>
          <button className="home-role-btn" onClick={() => navigate("/profile")}>
            View My Profile →
          </button>
        </div>

      </div>
    </div>
  );
}