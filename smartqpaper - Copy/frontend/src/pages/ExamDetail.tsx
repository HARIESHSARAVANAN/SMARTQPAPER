import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";

interface Exam {
  id: number;
  exam_name: string;
  template_type: string;
  duration: number;
  total_marks: number;
  start_time: string;
  end_time: string;
  status: string;
}

export default function ExamDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchExam() {
      try {
        const response = await API.get(`/exams/${id}`);
        setExam(response.data);
      } catch (err: any) {
        console.error("Error loading exam:", err);
        setError(err?.response?.data?.detail || err.message || "Failed to fetch exam details");
      } finally {
        setLoading(false);
      }
    }

    fetchExam();
  }, [id]);

  if (loading) return <div style={loadingStyle}>Loading exam details...</div>;

  if (error)
    return (
      <div style={errorStyle}>
        ⚠️ {error}
      </div>
    );

  if (!exam) return <div style={errorStyle}>Exam not found.</div>;

  return (
    <div style={containerStyle}>
      <style>{`
        .premium-btn {
          transition: all 0.3s ease;
        }
        .premium-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(212, 175, 55, 0.3) !important;
          color: var(--bg-primary) !important;
        }
        .premium-btn:active {
          transform: translateY(0px);
        }
        .ghost-btn {
          transition: all 0.2s ease;
        }
        .ghost-btn:hover {
          background: rgba(255, 255, 255, 0.1) !important;
          border-color: rgba(255, 255, 255, 0.2) !important;
        }
      `}</style>

      <div style={headerRow}>
        <button className="ghost-btn" style={backBtnStyle} onClick={() => navigate("/exams")}>
          ← Back to Exams
        </button>
      </div>

      <div style={cardStyle}>

        <div style={cardHeaderRow}>
          <h2 style={pageTitle}>{exam.exam_name}</h2>
          <span style={statusBadge(exam.status)}>{exam.status.toUpperCase()}</span>
        </div>

        <div style={metaGrid}>

          <div style={metaBlock}>
            <span style={metaLabel}>Template Profile</span>
            <span style={metaValue}>{exam.template_type}</span>
          </div>

          <div style={metaBlock}>
            <span style={metaLabel}>Duration</span>
            <span style={metaValue}>{exam.duration} Minutes</span>
          </div>

          <div style={metaBlock}>
            <span style={metaLabel}>Total Marks</span>
            <span style={metaValueHighlight}>{exam.total_marks}</span>
          </div>

          <div style={metaBlock}>
            <span style={metaLabel}>Start Time</span>
            <span style={metaValue}>{new Date(exam.start_time).toLocaleString()}</span>
          </div>

          <div style={metaBlock}>
            <span style={metaLabel}>End Time</span>
            <span style={metaValue}>{new Date(exam.end_time).toLocaleString()}</span>
          </div>

        </div>

        <hr style={divider} />

        {/* ACTION BUTTONS */}
        <div style={actionsContainer}>
          <button
            className="premium-btn"
            onClick={() => navigate(`/exams/${id}/preview`)}
            style={primaryBtnStyle}
          >
            Preview Exam Paper
          </button>
        </div>

      </div>
    </div>
  );
}

/* ================= STYLES ================= */

const containerStyle: React.CSSProperties = {
  padding: "40px 16px",
  maxWidth: "900px",
  margin: "0 auto",
  minHeight: "100vh",
};

const headerRow: React.CSSProperties = {
  marginBottom: "20px"
};

const backBtnStyle: React.CSSProperties = {
  background: "rgba(255, 255, 255, 0.03)",
  color: "var(--text-secondary)",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  padding: "8px 16px",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: "13px"
};

const cardStyle: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "40px 48px",
  borderRadius: "24px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
};

const cardHeaderRow: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  marginBottom: "32px"
};

const pageTitle: React.CSSProperties = {
  fontSize: "32px",
  fontWeight: 800,
  color: "var(--text-primary)",
  margin: 0,
  letterSpacing: "-0.01em",
};

const statusBadge = (status: string): React.CSSProperties => {
  const isLive = status.toLowerCase() === "live";
  return {
    background: isLive ? "rgba(52, 211, 153, 0.1)" : "rgba(251, 191, 36, 0.1)",
    color: isLive ? "var(--success)" : "var(--accent-primary)",
    border: `1px solid ${isLive ? "rgba(52, 211, 153, 0.2)" : "rgba(251, 191, 36, 0.2)"}`,
    padding: "6px 14px",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.05em"
  };
};

const metaGrid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: "24px",
  background: "var(--bg-translucent)",
  padding: "24px",
  borderRadius: "16px",
  border: "1px solid rgba(255, 255, 255, 0.03)"
};

const metaBlock: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "6px"
};

const metaLabel: React.CSSProperties = {
  color: "var(--text-secondary)",
  fontSize: "13px",
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.05em"
};

const metaValue: React.CSSProperties = {
  color: "var(--text-primary)",
  fontSize: "15px",
  fontWeight: 500
};

const metaValueHighlight: React.CSSProperties = {
  color: "var(--accent-primary)",
  fontSize: "18px",
  fontWeight: 800
};

const divider: React.CSSProperties = {
  margin: "40px 0",
  border: "none",
  borderTop: "1px solid rgba(255, 255, 255, 0.08)"
};

const actionsContainer: React.CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
};

const primaryBtnStyle: React.CSSProperties = {
  background: "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-dark) 100%)",
  color: "var(--bg-primary)",
  border: "none",
  padding: "12px 32px",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: 700,
  fontSize: "15px",
  boxShadow: "0 4px 15px rgba(212, 175, 55, 0.2)",
};

const loadingStyle: React.CSSProperties = {
  padding: "60px",
  textAlign: "center",
  color: "var(--text-secondary)",
  fontSize: "16px"
};

const errorStyle: React.CSSProperties = {
  padding: "40px",
  textAlign: "center",
  color: "var(--danger)",
  fontSize: "16px",
  background: "rgba(239,68,68,0.1)",
  border: "1px solid rgba(239,68,68,0.2)",
  margin: "40px",
  borderRadius: "12px"
};