import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Exam {
  id: number;
  exam_name: string;
  template_type: string;
  subject_id: number;
  duration: number;
  start_time: string;
  end_time: string;
  created_at: string;
  status: string;
  total_marks: number;
}

interface ExamOverviewResponse {
  upcoming: Exam[];
  live: Exam[];
  completed: Exam[];
}

export default function ExamOverview() {
  const navigate = useNavigate();
  const [data, setData] = useState<ExamOverviewResponse>({
    upcoming: [],
    live: [],
    completed: [],
  });

  const fetchExams = async () => {
    try {
      const response = await API.get("/exams");
      setData(response.data);
    } catch (error) {
      console.error("Failed to fetch exams", error);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this exam?")) return;

    try {
      await API.delete(`/exams/${id}`);
      fetchExams();
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || "Delete failed");
    }
  };

  const renderSection = (title: string, exams: Exam[]) => (
    <div style={{ marginBottom: "50px" }}>
      <h2 style={sectionTitle}>{title}</h2>

      {exams.length === 0 ? (
        <p style={emptyText}>No exams in this category.</p>
      ) : (
        <div style={grid}>
          {exams.map((exam) => (
            <div key={exam.id} className="card-hover" style={card}>
              <div style={cardHeader}>
                <h3 style={examTitle}>{exam.exam_name}</h3>
                <span style={getStatusBadge(exam.status)}>
                  {exam.status}
                </span>
              </div>

              <div style={metaInfo}>
                <div style={metaRow}>
                  <strong style={metaKey}>Template</strong>
                  <span style={metaValBadge}>{exam.template_type}</span>
                </div>
                <div style={metaRow}>
                  <strong style={metaKey}>Duration</strong>
                  <span style={metaVal}>{exam.duration} min</span>
                </div>
                <div style={metaRow}>
                  <strong style={metaKey}>Total Marks</strong>
                  <span style={metaVal}>{exam.total_marks}</span>
                </div>
                <div style={{ ...metaRow, marginTop: "12px" }}>
                  <strong style={metaKey}>Start Window</strong>
                  <span style={metaDate}>{new Date(exam.start_time).toLocaleString()}</span>
                </div>
                <div style={metaRow}>
                  <strong style={metaKey}>End Window</strong>
                  <span style={metaDate}>{new Date(exam.end_time).toLocaleString()}</span>
                </div>
              </div>

              <div style={actionRow}>
                {exam.status === "Upcoming" && (
                  <>
                    <button
                      className="ghost-btn"
                      style={primaryBtn}
                      onClick={() => navigate(`/exams/${exam.id}`)}
                    >
                      Edit
                    </button>
                    <button
                      className="delete-btn"
                      style={dangerBtn}
                      onClick={() => handleDelete(exam.id)}
                    >
                      Delete
                    </button>
                  </>
                )}

                {exam.status === "Live" && (
                  <button
                    className="ghost-btn"
                    style={{ ...primaryBtn, flex: "none", width: "100%" }}
                    onClick={() => navigate(`/exams/${exam.id}`)}
                  >
                    View Details
                  </button>
                )}

                {exam.status === "Completed" && (
                  <>
                    <button
                      className="ghost-btn"
                      style={primaryBtn}
                      onClick={() => navigate(`/exams/${exam.id}`)}
                    >
                      View Details
                    </button>
                    <button
                      className="download-btn"
                      style={secondaryBtn}
                      onClick={() =>
                        window.open(
                          `${API.defaults.baseURL}/exams/${exam.id}/download`,
                          "_blank"
                        )
                      }
                    >
                      Download
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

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
        .ghost-btn {
          transition: all 0.2s ease;
        }
        .ghost-btn:hover {
          background: rgba(255, 255, 255, 0.1) !important;
          border-color: rgba(255, 255, 255, 0.2) !important;
        }
        .delete-btn {
          transition: all 0.2s ease;
        }
        .delete-btn:hover {
          background: rgba(220, 38, 38, 0.2) !important;
          border-color: rgba(220, 38, 38, 0.5) !important;
          color: var(--text-primary) !important;
        }
        .download-btn {
          transition: all 0.2s ease;
        }
        .download-btn:hover {
          background: rgba(251, 191, 36, 0.2) !important;
          border-color: rgba(251, 191, 36, 0.5) !important;
          color: #fbd38d !important;
        }
      `}</style>
      <div style={headerRow}>
        <div>
          <h1 style={pageTitle}>Exam Overview</h1>
          <p style={subtitle}>
            Manage all academic exams here.
          </p>
        </div>

        <button
          className="premium-btn"
          style={createBtn}
          onClick={() => navigate("/exams/new")}
        >
          + Create Exam
        </button>
      </div>

      {renderSection("Upcoming Exams", data.upcoming)}
      {renderSection("Live Exams", data.live)}
      {renderSection("Completed Exams", data.completed)}
    </div>
  );
}

/* ================================
   STYLES
================================ */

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

const createBtn: React.CSSProperties = {
  padding: "12px 24px",
  background: "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-dark) 100%)",
  color: "var(--bg-primary)",
  border: "none",
  borderRadius: "12px",
  cursor: "pointer",
  fontWeight: 700,
  fontSize: "15px",
  boxShadow: "0 4px 15px rgba(212, 175, 55, 0.2)",
  transition: "all 0.3s ease",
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
  gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))",
  gap: "24px",
};

const card: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "32px",
  borderRadius: "20px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
};

const cardHeader: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  marginBottom: "24px",
};

const examTitle: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 700,
  color: "var(--text-primary)",
  margin: 0,
  lineHeight: "1.3"
};

const metaInfo: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  marginBottom: "32px",
};

const metaRow: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
};

const metaKey: React.CSSProperties = {
  fontSize: "13px",
  color: "var(--text-secondary)",
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.05em"
};

const metaVal: React.CSSProperties = {
  fontSize: "14px",
  color: "var(--text-muted)",
  fontWeight: 500
};

const metaDate: React.CSSProperties = {
  fontSize: "13px",
  color: "var(--text-tertiary)",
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

const actionRow: React.CSSProperties = {
  display: "flex",
  gap: "12px",
};

const primaryBtn: React.CSSProperties = {
  flex: 1,
  padding: "12px",
  borderRadius: "10px",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  background: "rgba(255, 255, 255, 0.03)",
  color: "var(--text-primary)",
  fontSize: "14px",
  fontWeight: 600,
  cursor: "pointer",
};

const secondaryBtn: React.CSSProperties = {
  flex: 1,
  padding: "12px",
  borderRadius: "10px",
  border: "1px solid rgba(251, 191, 36, 0.3)",
  background: "rgba(251, 191, 36, 0.1)",
  color: "var(--accent-primary)",
  fontSize: "14px",
  fontWeight: 600,
  cursor: "pointer",
};

const dangerBtn: React.CSSProperties = {
  flex: 1,
  padding: "12px",
  borderRadius: "10px",
  border: "1px solid rgba(220, 38, 38, 0.3)",
  background: "rgba(220, 38, 38, 0.1)",
  color: "var(--danger)",
  fontSize: "14px",
  fontWeight: 600,
  cursor: "pointer",
};

const emptyText: React.CSSProperties = {
  background: "rgba(0,0,0,0.1)",
  border: "1px dashed rgba(255, 255, 255, 0.1)",
  padding: "48px",
  textAlign: "center",
  borderRadius: "16px",
  color: "var(--text-secondary)",
  fontSize: "15px",
};

const getStatusBadge = (status: string): React.CSSProperties => {
  const base: React.CSSProperties = {
    padding: "6px 14px",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: 600,
    border: "1px solid transparent"
  };

  if (status === "Upcoming") {
    return {
      ...base,
      background: "rgba(167, 139, 250, 0.1)",
      color: "#a78bfa",
      borderColor: "rgba(167, 139, 250, 0.2)"
    };
  }
  if (status === "Live") {
    return {
      ...base,
      background: "rgba(251, 191, 36, 0.1)",
      color: "var(--accent-primary)",
      borderColor: "rgba(251, 191, 36, 0.2)"
    };
  }
  return {
    ...base,
    background: "rgba(148, 163, 184, 0.1)",
    color: "var(--text-secondary)",
    borderColor: "rgba(148, 163, 184, 0.2)"
  };
};