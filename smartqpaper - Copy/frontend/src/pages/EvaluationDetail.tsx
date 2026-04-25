import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Submission {
  submission_id: number;
  student_name: string;
  current_mark: number | null;
  total_mark: number;
  status: string;
}

export default function EvaluationDetail() {
  const { examId } = useParams();

  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingAll, setProcessingAll] = useState(false);
  const [analyzingId, setAnalyzingId] = useState<number | null>(null);

  const fetchSubmissions = async () => {
    try {
      const response = await API.get(
        `/evaluation/exams/${examId}/submissions`
      );
      setSubmissions(response.data);
    } catch {
      toast.error("Failed to load submissions");
    } finally {
      setLoading(false);
    }
  };

  const analyzeSubmission = async (submissionId: number) => {
    setAnalyzingId(submissionId);
    const toastId = toast.loading("Analyzing responses, please wait...");
    try {
      const response = await API.post(
        `/evaluation/submission/${submissionId}/analyze`
      );
      toast.success(`Evaluation completed successfully.\nScore: ${response.data.total_marks}`, { id: toastId });
      await fetchSubmissions();
    } catch {
      toast.error("Evaluation failed. Please try again.", { id: toastId });
    } finally {
      setAnalyzingId(null);
    }
  };

  const analyzeAll = async () => {
    setProcessingAll(true);
    const bulkToastId = toast.loading("Analyzing all pending submissions...");
    try {
      for (const s of submissions) {
        if (s.status !== "evaluated") {
          setAnalyzingId(s.submission_id);
          await API.post(
            `/evaluation/submission/${s.submission_id}/analyze`
          );
        }
      }
      toast.success("All pending submissions evaluated successfully.", { id: bulkToastId });
      await fetchSubmissions();
    } catch {
      toast.error("Bulk evaluation failed. Please try again.", { id: bulkToastId });
    } finally {
      setProcessingAll(false);
      setAnalyzingId(null);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [examId]);

  if (loading) {
    return <div style={{ padding: "40px", color: "var(--text-primary)" }}>Loading submissions...</div>;
  }

  const total = submissions.length;
  const evaluated = submissions.filter((s) => s.status === "evaluated").length;
  const progress = total === 0 ? 0 : Math.round((evaluated / total) * 100);

  return (
    <div style={containerStyle}>
      <style>{`
        .table-row {
          transition: all 0.2s ease;
        }
        .table-row:hover {
          background: rgba(255, 255, 255, 0.04);
        }
        .bulk-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(212, 175, 55, 0.3) !important;
          color: var(--bg-primary) !important;
        }
        .analyze-btn {
          transition: all 0.2s ease;
        }
        .analyze-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(52, 211, 153, 0.3) !important;
        }
        .reanalyze-btn {
          transition: all 0.2s ease;
        }
        .reanalyze-btn:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.1) !important;
          border-color: rgba(255, 255, 255, 0.2) !important;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
      `}</style>

      <div style={headerRow}>
        <div>
          <h1 style={pageTitle}>Exam Evaluation</h1>
          <p style={subtitle}>Review and score individual student attempts.</p>
        </div>
      </div>

      {/* ================= EXAM SUMMARY ================= */}
      <div style={summaryCard}>
        <div style={summaryRow}>
          <span style={summaryLabel}>Total Submissions:</span>
          <span style={summaryValue}>{total}</span>
        </div>

        <div style={summaryRow}>
          <span style={summaryLabel}>Evaluated:</span>
          <span style={summaryValue}>
            <span style={{ color: "var(--success)" }}>{evaluated}</span> / {total}
          </span>
        </div>

        <div style={{ marginTop: "20px" }}>
          <div style={progressContainer}>
            <div
              style={{
                ...progressBar,
                width: `${progress}%`,
                background: progress === 100 ? "linear-gradient(90deg, var(--success) 0%, var(--success-dark) 100%)" : "linear-gradient(90deg, var(--accent-secondary) 0%, var(--accent-primary) 100%)"
              }}
            />
          </div>
          <div style={progressText}>
            Evaluation Progress: <span style={{ color: progress === 100 ? "var(--success)" : "var(--accent-primary)", fontWeight: 600 }}>{progress}%</span>
          </div>
        </div>
      </div>

      {/* ================= BULK AI ================= */}
      <div style={actionsBar}>
        <button
          className="bulk-btn"
          style={{ ...bulkBtn, opacity: processingAll ? 0.7 : 1 }}
          onClick={analyzeAll}
          disabled={processingAll}
        >
          {processingAll ? "⏳ Processing Details..." : "⚡ Analyze All Using AI"}
        </button>
      </div>

      {/* ================= TABLE ================= */}
      <div style={tableWrapper}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>S.No</th>
              <th style={thStyle}>Student Name</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Mark</th>
              <th style={thStyle}>Total Mark</th>
              <th style={thStyle}>Action</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map((s, index) => {
              const isEvaluated = s.status === "evaluated";

              return (
                <tr key={s.submission_id} className="table-row">
                  <td style={tdStyle}>{index + 1}</td>
                  <td style={{ ...tdStyle, fontWeight: 600, color: "var(--text-primary)" }}>{s.student_name}</td>
                  <td style={tdStyle}>
                    <span style={isEvaluated ? badgeEvaluated : badgePending}>
                      {isEvaluated ? "Evaluated" : "Pending"}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontWeight: isEvaluated ? 700 : 400, color: isEvaluated ? "var(--success)" : "var(--text-secondary)" }}>
                    {isEvaluated ? s.current_mark : "-"}
                  </td>
                  <td style={tdStyle}>{s.total_mark}</td>
                  <td style={tdStyle}>
                    <button
                      className={isEvaluated ? "reanalyze-btn" : "analyze-btn"}
                      style={{
                         ...(isEvaluated ? outlineBtn : primaryActionBtn),
                         opacity: analyzingId === s.submission_id ? 0.7 : 1,
                         cursor: analyzingId === s.submission_id ? "not-allowed" : "pointer",
                         display: "flex",
                         alignItems: "center",
                         gap: "8px",
                         minWidth: "115px",
                         justifyContent: "center"
                      }}
                      onClick={() => analyzeSubmission(s.submission_id)}
                      disabled={analyzingId === s.submission_id || processingAll}
                    >
                      {analyzingId === s.submission_id ? (
                        <>
                          <span className="spinner"></span>
                          Analyzing
                        </>
                      ) : (
                        isEvaluated ? "Re-Analyze" : "Analyze"
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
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
  marginBottom: "40px",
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

const summaryCard: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "32px",
  borderRadius: "20px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  marginBottom: "32px",
  boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
};

const summaryRow: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: "12px",
  fontSize: "15px",
  borderBottom: "1px solid rgba(255,255,255,0.05)",
  paddingBottom: "12px"
};

const summaryLabel: React.CSSProperties = {
  color: "var(--text-secondary)",
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  fontSize: "13px"
};

const summaryValue: React.CSSProperties = {
  color: "var(--text-primary)",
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
  fontSize: "13px",
  marginTop: "8px",
  color: "var(--text-secondary)",
  display: "flex",
  justifyContent: "space-between"
};

const actionsBar: React.CSSProperties = {
  marginBottom: "24px",
  display: "flex",
  justifyContent: "flex-end",
};

const bulkBtn: React.CSSProperties = {
  background: "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-dark) 100%)",
  color: "var(--bg-primary)",
  border: "none",
  padding: "12px 24px",
  borderRadius: "12px",
  cursor: "pointer",
  fontWeight: 700,
  fontSize: "14px",
  boxShadow: "0 4px 15px rgba(212, 175, 55, 0.2)",
  transition: "all 0.3s ease",
};

const tableWrapper: React.CSSProperties = {
  background: "var(--bg-secondary)",
  borderRadius: "20px",
  overflow: "hidden",
  border: "1px solid rgba(255, 255, 255, 0.05)",
  boxShadow: "0 10px 30px rgba(0,0,0,0.2)"
};

const tableStyle: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
  textAlign: "left"
};

const thStyle: React.CSSProperties = {
  background: "var(--bg-translucent)",
  padding: "16px 20px",
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text-secondary)",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  borderBottom: "1px solid rgba(255, 255, 255, 0.05)"
};

const tdStyle: React.CSSProperties = {
  padding: "16px 20px",
  borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
  fontSize: "14px",
  color: "var(--text-muted)"
};

const badgePending: React.CSSProperties = {
  background: "rgba(251, 191, 36, 0.1)",
  color: "var(--accent-primary)",
  border: "1px solid rgba(251, 191, 36, 0.2)",
  padding: "4px 8px",
  borderRadius: "6px",
  fontSize: "12px",
  fontWeight: 600
};

const badgeEvaluated: React.CSSProperties = {
  background: "rgba(52, 211, 153, 0.1)",
  color: "var(--success)",
  border: "1px solid rgba(52, 211, 153, 0.2)",
  padding: "4px 8px",
  borderRadius: "6px",
  fontSize: "12px",
  fontWeight: 600
};

const primaryActionBtn: React.CSSProperties = {
  background: "linear-gradient(135deg, var(--success) 0%, #059669 100%)",
  color: "#fff",
  border: "none",
  padding: "8px 16px",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: "13px"
};

const outlineBtn: React.CSSProperties = {
  background: "rgba(255, 255, 255, 0.03)",
  color: "var(--text-primary)",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  padding: "8px 16px",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: "13px"
};