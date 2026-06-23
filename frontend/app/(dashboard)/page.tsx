"use client";
import Link from "next/link";

const stats = [
  { label: "Topics studied", value: "42", sub: "+3 this week" },
  { label: "Flashcards", value: "218", sub: "86% mastered" },
  { label: "Quiz score avg", value: "79%", sub: "↑ from 71%" },
  { label: "Study streak", value: "7d", sub: "Keep it up!" },
];

const actions = [
  {
    title: "Ask AI Tutor",
    desc: "Get grounded answers from textbooks",
    href: "/tutor",
    iconBg: "#eff6ff",
    iconColor: "#2563eb",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="10" r="3"/>
        <path d="M7 21v-1a5 5 0 0 1 10 0v1"/>
      </svg>
    ),
  },
  {
    title: "Review Flashcards",
    desc: "32 cards due for revision today",
    href: "/flashcards",
    iconBg: "#ecfdf5",
    iconColor: "#059669",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 15h0M12 15h0M17 15h0M7 9h10"/>
      </svg>
    ),
  },
  {
    title: "Take a Quiz",
    desc: "MCQs, Viva & case-based questions",
    href: "/quiz",
    iconBg: "#fff7ed",
    iconColor: "#d97706",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
  },
];

const subjects = [
  { name: "Hemodialysis Principles", progress: 78 },
  { name: "Water Treatment", progress: 55 },
  { name: "Dialysis Adequacy", progress: 62 },
  { name: "Vascular Access", progress: 40 },
  { name: "Peritoneal Dialysis", progress: 30 },
];

export default function DashboardPage() {
  return (
    <div style={{ padding: "28px 32px", maxWidth: 1000, color: "white" }}>

      {/* ── Header ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>Dashboard</h1>
        <button
          style={{
            fontSize: 13.5,
            fontWeight: 500,
            color: "#3b82f6",
            border: "1.5px solid #3b82f6",
            borderRadius: 999,
            padding: "6px 20px",
            background: "transparent",
            cursor: "pointer",
            letterSpacing: "0.01em",
          }}
        >
          Overview
        </button>
      </div>

      {/* ── Welcome Banner ── */}
      <div
        style={{
          position: "relative",
          borderRadius: 18,
          background: "linear-gradient(135deg, #1e40af 0%, #1e3a8a 60%, #172554 100%)",
          padding: "30px 36px",
          marginBottom: 24,
          overflow: "hidden",
        }}
      >
        {/* Decorative circles */}
        <div style={{
          position: "absolute", right: -10, top: "50%", transform: "translateY(-50%)",
          width: 160, height: 160, borderRadius: "50%",
          background: "rgba(96,165,250,0.18)", border: "1px solid rgba(96,165,250,0.15)",
        }} />
        <div style={{
          position: "absolute", right: 50, top: "20%",
          width: 90, height: 90, borderRadius: "50%",
          background: "rgba(147,197,253,0.1)",
        }} />
        <h2 style={{ margin: "0 0 8px 0", fontSize: 22, fontWeight: 700, color: "white" }}>
          Good morning, Praveen 👋
        </h2>
        <p style={{ margin: 0, fontSize: 14.5, color: "#bfdbfe" }}>
          You have 3 topics to revise today. Exam in 14 days.
        </p>
      </div>

      {/* ── Stats ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 30 }}>
        {stats.map((s) => (
          <div
            key={s.label}
            style={{
              background: "#161b27",
              borderRadius: 14,
              padding: "20px 22px",
              border: "1px solid #1f2937",
            }}
          >
            <p style={{ margin: "0 0 10px 0", fontSize: 12.5, color: "#9ca3af" }}>{s.label}</p>
            <p style={{ margin: "0 0 6px 0", fontSize: 30, fontWeight: 700, color: "white", lineHeight: 1 }}>{s.value}</p>
            <p style={{ margin: 0, fontSize: 12, color: "#6b7280" }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* ── Quick Actions ── */}
      <h3 style={{ margin: "0 0 14px 0", fontSize: 16, fontWeight: 600 }}>Quick actions</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 30 }}>
        {actions.map((a) => (
          <Link
            key={a.href}
            href={a.href}
            style={{
              background: "#161b27",
              border: "1px solid #1f2937",
              borderRadius: 16,
              padding: "22px",
              textDecoration: "none",
              display: "block",
              transition: "background 0.15s, border-color 0.15s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "#1c2333";
              (e.currentTarget as HTMLElement).style.borderColor = "#2d3748";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "#161b27";
              (e.currentTarget as HTMLElement).style.borderColor = "#1f2937";
            }}
          >
            {/* Icon square */}
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: a.iconBg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 18,
              }}
            >
              {a.icon}
            </div>
            <p style={{ margin: "0 0 6px 0", fontSize: 15, fontWeight: 700, color: "white" }}>{a.title}</p>
            <p style={{ margin: 0, fontSize: 13, color: "#6b7280", lineHeight: 1.5 }}>{a.desc}</p>
          </Link>
        ))}
      </div>

      {/* ── Subject Progress ── */}
      <h3 style={{ margin: "0 0 14px 0", fontSize: 16, fontWeight: 600 }}>Subject progress</h3>
      <div
        style={{
          background: "#161b27",
          border: "1px solid #1f2937",
          borderRadius: 16,
          padding: "22px 26px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {subjects.map((s) => (
            <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ color: "#d1d5db", fontSize: 14, width: 210, flexShrink: 0 }}>{s.name}</span>
              <div style={{ flex: 1, height: 6, borderRadius: 999, background: "#1f2937", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${s.progress}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: "linear-gradient(90deg, #2563eb, #3b82f6)",
                  }}
                />
              </div>
              <span style={{ color: "#9ca3af", fontSize: 13.5, width: 38, textAlign: "right", flexShrink: 0 }}>
                {s.progress}%
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
