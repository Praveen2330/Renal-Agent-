"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import {
  LayoutDashboard,
  BrainCircuit,
  BookOpen,
  CreditCard,
  ClipboardList,
  CalendarDays,
  FileText,
  Settings,
} from "lucide-react";

const navSections = [
  {
    label: "MAIN",
    items: [
      { name: "Dashboard", href: "/", icon: LayoutDashboard },
      { name: "AI Tutor", href: "/tutor", icon: BrainCircuit },
    ],
  },
  {
    label: "STUDY TOOLS",
    items: [
      { name: "Smart Notes", href: "/notes", icon: BookOpen },
      { name: "Flashcards", href: "/flashcards", icon: CreditCard },
      { name: "Quiz", href: "/quiz", icon: ClipboardList },
      { name: "Study Planner", href: "/planner", icon: CalendarDays },
    ],
  },
  {
    label: "RESOURCES",
    items: [
      { name: "Documents", href: "/documents", icon: FileText },
      { name: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useUser();

  const initials =
    user?.firstName && user?.lastName
      ? `${user.firstName[0]}${user.lastName[0]}`
      : user?.firstName
      ? user.firstName.slice(0, 2).toUpperCase()
      : "PN";

  const displayName = user?.fullName || user?.firstName || "Praveen N";

  return (
    <aside
      style={{ width: 256, minWidth: 256, background: "#0d1117", borderRight: "1px solid #1c2333" }}
      className="h-full hidden md:flex flex-col"
    >
      {/* Logo */}
      <div style={{ padding: "20px", borderBottom: "1px solid #1c2333" }}>
        <div className="flex items-center gap-3">
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" fill="white"/>
            </svg>
          </div>
          <div>
            <div style={{ color: "white", fontWeight: 700, fontSize: 15, lineHeight: 1.2 }}>DialysisAI</div>
            <div style={{ color: "#6b7280", fontSize: 11 }}>Learning Platform</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "16px 12px", overflowY: "auto" }} className="space-y-5">
        {navSections.map((section) => (
          <div key={section.label}>
            <p
              style={{
                color: "#4b5563",
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                paddingLeft: 10,
                marginBottom: 6,
              }}
            >
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "9px 12px",
                      borderRadius: 8,
                      fontSize: 13.5,
                      fontWeight: 500,
                      textDecoration: "none",
                      background: isActive ? "#1c2333" : "transparent",
                      color: isActive ? "#fff" : "#9ca3af",
                      transition: "all 0.15s",
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        (e.currentTarget as HTMLElement).style.background = "#161b27";
                        (e.currentTarget as HTMLElement).style.color = "#e5e7eb";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        (e.currentTarget as HTMLElement).style.background = "transparent";
                        (e.currentTarget as HTMLElement).style.color = "#9ca3af";
                      }
                    }}
                  >
                    <item.icon
                      size={16}
                      style={{ color: isActive ? "#60a5fa" : "#6b7280", flexShrink: 0 }}
                    />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: "16px", borderTop: "1px solid #1c2333" }}>
        <div className="flex items-center gap-3">
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: 13,
              fontWeight: 600,
              flexShrink: 0,
            }}
          >
            {initials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: "white", fontSize: 13.5, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {displayName}
            </div>
            <div style={{ color: "#6b7280", fontSize: 11 }}>RDT Student</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
