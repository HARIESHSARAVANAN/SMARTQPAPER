import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { ThemeLayout } from "../components/ThemeLayout";
import { ThemeToggle } from "../components/ThemeToggle";

export default function SidebarLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const role = localStorage.getItem("role");

  const [isCollapsed, setIsCollapsed] = useState(false);

  // Auto-collapse on small screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
      }
    };
    window.addEventListener("resize", handleResize);
    // Initial check
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
  };

  const isActive = (path: string) => location.pathname.startsWith(path);

  const getIconForLabel = (label: string) => {
    switch (label) {
      case "Student Dashboard": return "🎓";
      case "Attempt Exams": return "📝";
      case "Subjects": return "📚";
      case "Results": return "📊";
      case "Dashboard": return "🏠";
      case "Exams": return "⏱️";
      case "Evaluation": return "✅";
      case "Users": return "👥";
      case "Announcements": return "📢";
      case "AI Generate": return "🤖";
      default: return "🔹";
    }
  };

  const menuItem = (path: string, label: string, allowedRoles: string[]) => {
    if (!role || !allowedRoles.includes(role)) return null;

    const active = isActive(path);

    return (
      <div
        onClick={() => navigate(path)}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: isCollapsed ? "center" : "flex-start",
          padding: isCollapsed ? "12px 0" : "12px 14px",
          marginBottom: "8px",
          borderRadius: "10px",
          cursor: "pointer",
          fontSize: "14px",
          fontWeight: 600,
          transition: "all 0.3s ease",
          background: active ? "rgba(212, 175, 55, 0.15)" : "transparent",
          color: active ? "var(--accent-primary)" : "var(--text-secondary)",
          border: active ? "1px solid rgba(212, 175, 55, 0.3)" : "1px solid transparent",
        }}
        onMouseEnter={(e) => {
          if (!active) {
            e.currentTarget.style.color = "var(--text-primary)";
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
          }
        }}
        onMouseLeave={(e) => {
          if (!active) {
            e.currentTarget.style.color = "var(--text-secondary)";
            e.currentTarget.style.background = "transparent";
          }
        }}
        title={isCollapsed ? label : ""}
      >
        <span style={{ fontSize: "18px", marginRight: isCollapsed ? "0" : "12px" }}>
          {getIconForLabel(label)}
        </span>
        {!isCollapsed && <span>{label}</span>}
      </div>
    );
  };

  return (
    <ThemeLayout>
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          background: "transparent", // Let glow show through
        }}
      >
      {/* ================= SIDEBAR ================= */}
      {!location.pathname.match(/\/student\/exam\/\d+/) && (
      <div
        style={{
          width: isCollapsed ? "80px" : "260px",
          background: "var(--bg-card)", // Dark gray
          padding: "24px 16px",
          borderRight: "1px solid var(--border-color)",
          display: "flex",
          flexDirection: "column",
          boxShadow: "4px 0 15px rgba(0,0,0,0.2)",
          transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          zIndex: 20
        }}
      >
        {/* LOGO & TOGGLE */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: isCollapsed ? "center" : "space-between",
            marginBottom: "40px",
            color: "var(--accent-primary)", // Premium gold
            overflow: "hidden"
          }}
        >
          {!isCollapsed && (
            <div style={{ fontSize: "20px", fontWeight: 700, whiteSpace: "nowrap" }}>
              SmartQPaper 🚀
            </div>
          )}

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            style={{
              background: "transparent",
              border: "none",
              color: "var(--text-secondary)",
              cursor: "pointer",
              padding: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "6px",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--accent-primary)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-secondary)")}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden" }}>
          {/* ================= STUDENT ================= */}
          {menuItem("/student/dashboard", "Student Dashboard", ["student"])}
          {menuItem("/student/exams", "Attempt Exams", ["student"])}
          {menuItem("/subjects", "Subjects", ["student"])}
          {menuItem("/results", "Results", ["student"])}
          {menuItem("/announcements", "Announcements", ["student"])}

          {/* ================= TEACHER ================= */}
          {menuItem("/dashboard", "Dashboard", ["teacher"])}
          {menuItem("/subjects", "Subjects", ["teacher"])}
          {menuItem("/exams", "Exams", ["teacher"])}
          {menuItem("/evaluation", "Evaluation", ["teacher"])}
          {menuItem("/announcements", "Announcements", ["teacher"])}

          {/* ================= ADMIN ================= */}
          {menuItem("/admin/dashboard", "Dashboard", ["admin"])}
          {menuItem("/admin/users", "Users", ["admin"])}
          {menuItem("/admin/subjects", "Subjects", ["admin"])}
          {menuItem("/admin/exams", "Exams", ["admin"])}
          {menuItem("/admin/results", "Results", ["admin"])}
          {/* Keep admin/announcements for admin to create announcements, and /announcements is the shared view, but we can just let admin use admin/announcements */}
          {menuItem("/admin/announcements", "Announcements", ["admin"])}
        </div>

        {/* ================= LOGOUT ================= */}
        <div
          onClick={logout}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "12px",
            background: "rgba(239, 68, 68, 0.1)", // Subtle red bg
            border: "1px solid rgba(239, 68, 68, 0.3)",
            borderRadius: "10px",
            cursor: "pointer",
            color: "var(--danger)", // Red text
            fontSize: "14px",
            fontWeight: 600,
            marginTop: "10px",
            transition: "all 0.2s ease"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--danger)";
            e.currentTarget.style.color = "white";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(239, 68, 68, 0.1)";
            e.currentTarget.style.color = "var(--danger)";
          }}
          title={isCollapsed ? "Logout" : ""}
        >
          <span style={{ fontSize: "16px", marginRight: isCollapsed ? "0" : "8px" }}>🚪</span>
          {!isCollapsed && <span>Logout</span>}
        </div>

        {/* Global Theme Toggle pinned at the absolute bottom */}
        <div style={{ marginTop: "15px", display: "flex", justifyContent: "center" }}>
          {!isCollapsed && <ThemeToggle />}
          {isCollapsed && (
             <div onClick={() => document.querySelector('.theme-toggle-btn')?.dispatchEvent(new MouseEvent('click', { bubbles: true }))} style={{ cursor: "pointer", fontSize: "20px" }}>🌓</div>
          )}
        </div>
      </div>
      )}

      {/* ================= MAIN CONTENT ================= */}
      <div
        style={{
          flex: 1,
          padding: location.pathname.match(/\/student\/exam\/\d+/) ? "0px" : "40px",
          paddingBottom: "80px",
          overflowY: "auto",
          background: "transparent", // Allow theme glowing orbs to pass through
          color: "var(--text-primary)",      
          transition: "padding 0.3s ease",
        }}
      >
        <Outlet />
      </div>
    </div>
    </ThemeLayout>
  );
}