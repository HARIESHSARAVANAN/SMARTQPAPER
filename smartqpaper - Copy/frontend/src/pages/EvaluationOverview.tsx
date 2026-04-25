import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Exam {
  exam_id: number;
  exam_name: string;
  pattern: string;
  submissions: number;
  evaluated: number;
}

export default function EvaluationOverview() {
  const navigate = useNavigate();

  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchExams = async () => {
    try {
      const response = await API.get("/evaluation/exams");
      const examsData = response.data;

      const examsWithEvaluation = await Promise.all(
        examsData.map(async (exam: any) => {
          try {
            const sub = await API.get(
              `/evaluation/exams/${exam.exam_id}/submissions`
            );
            const submissions = sub.data;
            const evaluated = submissions.filter(
              (s: any) => s.current_mark !== null
            ).length;

            return {
              ...exam,
              evaluated
            };
          } catch {
            return {
              ...exam,
              evaluated: 0
            };
          }
        })
      );

      setExams(examsWithEvaluation);
    } catch {
      toast.error("Failed to load exams");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  if (loading) {
    return <div style={{ padding: "40px", color: "var(--text-primary)" }}>Loading evaluations...</div>;
  }

  return (
    <div style={containerStyle}>
      <style>{`
        .premium-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(212, 175, 55, 0.3) !important;
          color: var(--bg-primary) !important;
        }
        .premium-btn:active {
          transform: translateY(0px);
        }
        .card-hover {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .card-hover:hover {
          transform: translateY(-6px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.5) !important;
          border-color: rgba(212, 175, 55, 0.4) !important;
        }
      `}</style>

      <div style={headerRow}>
        <div>
          <h1 style={pageTitle}>Evaluation Overview</h1>
          <p style={subtitle}>
            Review and analyze student submissions.
          </p>
        </div>
      </div>

      <h2 style={sectionTitle}>Completed Exams</h2>

      {exams.length === 0 && (
        <div style={emptyCard}>
          <h3 style={{ color: "var(--text-primary)", fontSize: "20px", marginBottom: "8px" }}>No exams available</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "15px" }}>
            Exams will appear here once students submit them.
          </p>
        </div>
      )}

      <div style={grid}>
        {exams.map((exam) => {
          const progress =
            exam.submissions === 0
              ? 0
              : Math.round((exam.evaluated / exam.submissions) * 100);

          return (
            <div key={exam.exam_id} className="card-hover" style={card}>
              <div style={cardHeader}>
                {exam.exam_name}
              </div>

              <div style={metaInfo}>
                <div style={infoRow}>
                  <strong>Pattern:</strong> <span style={metaValBadge}>{exam.pattern}</span>
                </div>
                <div style={infoRow}>
                  <strong>Duration:</strong> 90 Minutes
                </div>
                <div style={infoRow}>
                  <strong>Total Marks:</strong> 100
                </div>
                <div style={infoRow}>
                  <strong>Submissions:</strong> {exam.submissions}
                </div>
                <div style={infoRow}>
                  <strong>Evaluated:</strong> <span style={{ color: "var(--success)", fontWeight: 700 }}>{exam.evaluated}</span> / {exam.submissions}
                </div>
              </div>

              <div style={{ marginTop: "24px" }}>
                <div style={progressContainer}>
                  <div
                    style={{
                      ...progressBar,
                      width: `${progress}%`,
                      // dynamic color based on 100% or not
                      background: progress === 100 ? "linear-gradient(90deg, var(--success) 0%, var(--success-dark) 100%)" : "linear-gradient(90deg, var(--accent-secondary) 0%, var(--accent-primary) 100%)"
                    }}
                  />
                </div>
                <div style={progressText}>
                  Evaluation Progress: <span style={{ color: progress === 100 ? "var(--success)" : "var(--accent-primary)", fontWeight: 600 }}>{progress}%</span>
                </div>
              </div>

              <button
                className="premium-btn"
                style={analyzeBtn}
                onClick={() => navigate(`/evaluation/${exam.exam_id}`)}
              >
                Analyze Evaluation
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================= STYLES ================= */

const containerStyle: React.CSSProperties = {
  padding: "24px 16px",
  maxWidth: "1200px",
  margin: "0 auto",
  minHeight: "100vh",
};

const headerRow: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "48px",
};

const pageTitle: React.CSSProperties = {
  fontSize: "32px",
  fontWeight: 800,
  color: "var(--text-primary)",
  margin: "0 0 8px 0",
  letterSpacing: "-0.01em",
};

const subtitle: React.CSSProperties = {
  color: "var(--text-secondary)",
  fontSize: "16px",
  margin: 0
};

const sectionTitle: React.CSSProperties = {
  fontSize: "24px",
  fontWeight: 700,
  marginBottom: "24px",
  color: "var(--text-primary)",
  letterSpacing: "-0.01em"
};

const grid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
  gap: "24px",
};

const card: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "32px",
  borderRadius: "20px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
  display: "flex",
  flexDirection: "column"
};

const cardHeader: React.CSSProperties = {
  fontSize: "22px",
  fontWeight: 700,
  color: "var(--text-primary)",
  marginBottom: "24px",
  letterSpacing: "-0.01em",
  textTransform: "uppercase",
};

const metaInfo: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "10px",
};

const infoRow: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  fontSize: "14px",
  color: "var(--text-muted)"
};

const metaValBadge: React.CSSProperties = {
  fontSize: "12px",
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.1)",
  padding: "4px 8px",
  borderRadius: "6px",
  color: "var(--text-muted)",
  fontWeight: 600
};

const progressContainer: React.CSSProperties = {
  height: "8px",
  background: "rgba(255, 255, 255, 0.1)",
  borderRadius: "6px",
  marginTop: "12px",
  overflow: "hidden"
};

const progressBar: React.CSSProperties = {
  height: "100%",
  borderRadius: "6px",
  transition: "width 0.5s ease"
};

const progressText: React.CSSProperties = {
  fontSize: "12px",
  marginTop: "8px",
  color: "var(--text-secondary)",
  display: "flex",
  justifyContent: "space-between"
};

const analyzeBtn: React.CSSProperties = {
  marginTop: "32px",
  width: "100%",
  background: "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-dark) 100%)",
  color: "var(--bg-primary)",
  border: "none",
  padding: "12px",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: 700,
  fontSize: "14px",
  boxShadow: "0 4px 15px rgba(212, 175, 55, 0.2)",
  transition: "all 0.3s ease",
};

const emptyCard: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "64px 32px",
  borderRadius: "20px",
  textAlign: "center",
  border: "1px dashed rgba(255, 255, 255, 0.1)",
  boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
};