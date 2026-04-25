import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

interface DashboardStats {
  live_exams: number;
  upcoming_exams: number;
  completed_exams: number;
  subjects: number;
}

export default function StudentDashboard() {

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await API.get("/student/dashboard");
      setStats(res.data);
    } catch (err) {
      console.error("Dashboard load error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={loadingBox}>Loading dashboard...</div>;
  }

  return (
    <div style={container}>

      {/* HERO */}
      <div style={hero}>

        <div>
          <h1 style={heroTitle}>Student Dashboard <span style={{ fontSize: "1.1em" }}>🎓</span></h1>

          <p style={heroText}>
            Track your exams, browse detailed subjects, and view comprehensive results.
          </p>
        </div>

        <div style={heroBadge}>
          SmartQPaper
        </div>

      </div>


      {/* STAT CARDS */}
      <div style={sectionContainer}>
        <h2 style={sectionHeading}>Overview</h2>
        <div style={statsGrid}>

          <StatCard
            title="Live Exams"
            value={stats?.live_exams ?? 0}
            color="var(--success)"
          />

          <StatCard
            title="Upcoming Exams"
            value={stats?.upcoming_exams ?? 0}
            color="var(--accent-primary)"
          />

          <StatCard
            title="Completed Exams"
            value={stats?.completed_exams ?? 0}
            color="var(--text-muted)"
          />

          <StatCard
            title="Subjects"
            value={stats?.subjects ?? 0}
            color="var(--text-primary)"
          />

        </div>
      </div>


      {/* QUICK ACTIONS */}
      <div style={sectionContainer}>
        <h2 style={sectionHeading}>Quick Actions</h2>
        <div style={actionGrid}>

          <ActionCard
            icon="📝"
            title="Attempt Exams"
            desc="Start or continue your scheduled exams"
            onClick={() => navigate("/student/exams")}
          />

          <ActionCard
            icon="📚"
            title="Subjects Library"
            desc="Browse and explore available subjects"
            onClick={() => navigate("/subjects")}
          />

          <ActionCard
            icon="📊"
            title="Performance"
            desc="Review your detailed exam results"
            onClick={() => navigate("/results")}
          />

        </div>
      </div>

    </div>
  );
}



/* ===================== */
/* COMPONENTS */
/* ===================== */

function StatCard({ title, value, color }: any) {
  return (
    <div
      style={statCard}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-6px)";
        e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.5)";
        e.currentTarget.style.borderColor = "rgba(212, 175, 55, 0.3)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 8px 16px rgba(0,0,0,0.2)";
        e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
      }}
    >
      <h3 style={{ ...statValue, color }}>{value}</h3>
      <p style={statTitle}>{title}</p>
    </div>
  );
}


function ActionCard({ icon, title, desc, onClick }: any) {
  return (
    <div
      style={actionCard}
      onClick={onClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-6px)";
        e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.5)";
        e.currentTarget.style.borderColor = "rgba(212, 175, 55, 0.4)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 10px 25px rgba(0,0,0,0.3)";
        e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
      }}
    >
      <div style={actionIcon}>{icon}</div>
      <h3 style={actionTitle}>{title}</h3>
      <p style={actionDesc}>{desc}</p>
    </div>
  );
}



/* ===================== */
/* STYLES */
/* ===================== */

const container: React.CSSProperties = {
  maxWidth: "1200px",
  margin: "0 auto",
  padding: "16px"
};

const sectionContainer: React.CSSProperties = {
  marginTop: "48px",
};

const sectionHeading: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 600,
  color: "var(--text-primary)",
  marginBottom: "24px",
  letterSpacing: "-0.01em",
};

const hero: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "48px",
  borderRadius: "24px",
  background: "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-dark) 100%)",
  color: "var(--bg-primary)",
  marginBottom: "40px",
  boxShadow: "0 20px 40px rgba(180, 83, 9, 0.25)",
  position: "relative",
  overflow: "hidden"
};

const heroTitle: React.CSSProperties = {
  fontSize: "36px",
  fontWeight: 800,
  margin: 0,
  letterSpacing: "-0.03em"
};

const heroText: React.CSSProperties = {
  marginTop: "12px",
  fontSize: "16px",
  fontWeight: 500,
  opacity: 0.95,
  maxWidth: "500px",
  lineHeight: "1.6"
};

const heroBadge: React.CSSProperties = {
  background: "rgba(15, 23, 42, 0.15)",
  padding: "12px 24px",
  borderRadius: "100px",
  fontWeight: 700,
  fontSize: "14px",
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  border: "1px solid rgba(15, 23, 42, 0.1)"
};


/* STAT CARDS */

const statsGrid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "24px",
};

const statCard: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "32px 24px",
  borderRadius: "20px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  textAlign: "center",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  boxShadow: "0 8px 16px rgba(0,0,0,0.2)",
  cursor: "default"
};

const statValue: React.CSSProperties = {
  fontSize: "42px",
  fontWeight: 800,
  margin: "0 0 8px 0",
  lineHeight: 1
};

const statTitle: React.CSSProperties = {
  fontSize: "15px",
  color: "var(--text-secondary)",
  fontWeight: 500,
  margin: 0,
  letterSpacing: "0.01em"
};


/* ACTIONS */

const actionGrid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "24px"
};

const actionCard: React.CSSProperties = {
  background: "linear-gradient(180deg, var(--bg-card) 0%, rgba(31,41,55,0.8) 100%)",
  padding: "32px",
  borderRadius: "20px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  cursor: "pointer",
  textAlign: "center",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  boxShadow: "0 10px 25px rgba(0,0,0,0.3)"
};

const actionIcon: React.CSSProperties = {
  fontSize: "40px",
  marginBottom: "20px",
  display: "inline-block",
  padding: "16px",
  background: "rgba(15, 23, 42, 0.5)",
  borderRadius: "50%",
  boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5)"
};

const actionTitle: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 700,
  color: "var(--text-primary)",
  margin: "0 0 10px 0",
  letterSpacing: "-0.01em"
};

const actionDesc: React.CSSProperties = {
  fontSize: "15px",
  color: "var(--text-secondary)",
  margin: 0,
  lineHeight: "1.6"
};


const loadingBox: React.CSSProperties = {
  padding: "60px",
  textAlign: "center",
  color: "var(--accent-primary)",
  fontSize: "18px",
  fontWeight: 500
};