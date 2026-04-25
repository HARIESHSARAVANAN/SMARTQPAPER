import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Subject {
  id: number;
  name: string;
  created_by: number;
  created_by_name?: string;
  created_at: string;
}

export default function Subjects() {

  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const [subjects, setSubjects] = useState<Subject[]>([]);

  const fetchSubjects = async () => {
    try {
      const response = await API.get("/subjects");
      setSubjects(response.data);
    } catch (error) {
      console.error("Failed to fetch subjects", error);
    }
  };

  const deleteSubject = async (id: number) => {

    const confirmDelete = window.confirm(
      "Deleting subject will remove all units, topics, and questions. Continue?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/subjects/${id}`);
      fetchSubjects();
    } catch {
      toast.error("Failed to delete subject");
    }

  };

  useEffect(() => {
    fetchSubjects();
  }, []);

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
      `}</style>
      {/* ===== HEADER ===== */}

      <div style={headerStyle}>
        <div>
          <h2 style={titleStyle}>Subject Overview</h2>
          <p style={subtitleStyle}>
            {role === "student"
              ? "Browse available academic subjects."
              : "Manage all academic subjects here."}
          </p>
        </div>

        {/* Hide Add button for students */}
        {role === "teacher" && (
          <button
            className="premium-btn"
            onClick={() => navigate("/subjects/new")}
            style={addButton}
          >
            + Add Subject
          </button>
        )}
      </div>

      {/* ===== GRID ===== */}

      {subjects.length > 0 ? (
        <div style={gridStyle}>
          {subjects.map((sub) => (
            <div key={sub.id} className="card-hover" style={cardStyle}>
              {/* Top Accent */}
              <div style={accentStrip} />

              {/* Content */}
              <div style={contentWrapper}>
                <div>
                  <h3 style={subjectName}>{sub.name}</h3>

                  <div style={badgeStyle}>
                    Academic Subject
                  </div>

                  <p style={createdText}>
                    Created {sub.created_by_name ? `by ${sub.created_by_name} ` : ""}on{" "}
                    {new Date(sub.created_at).toLocaleDateString()}
                  </p>
                </div>

                {/* Buttons */}
                <div style={buttonRow}>
                  <button
                    className="ghost-btn"
                    onClick={() => navigate(`/subjects/${sub.id}`)}
                    style={manageBtn}
                  >
                    {role === "student" ? "View Details" : "Manage Subject"}
                  </button>

                  {/* Delete hidden for students */}
                  {role === "teacher" && (
                    <button
                      className="delete-btn"
                      onClick={() => deleteSubject(sub.id)}
                      style={deleteBtn}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={emptyCard}>
          <h3 style={{ color: "var(--text-primary)", fontSize: "20px", marginBottom: "8px" }}>No subjects yet</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "15px" }}>
            Click the “Add Subject” button to create your first subject.
          </p>
        </div>
      )}
    </div>
  );
}

/* ================= STYLES ================= */

const containerStyle: React.CSSProperties = {
  maxWidth: "1200px",
  margin: "0 auto",
  padding: "24px 16px",
};

const headerStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "48px",
};

const titleStyle: React.CSSProperties = {
  fontSize: "32px",
  fontWeight: 800,
  color: "var(--text-primary)",
  margin: "0 0 8px 0",
  letterSpacing: "-0.01em",
};

const subtitleStyle: React.CSSProperties = {
  color: "var(--text-secondary)",
  fontSize: "16px",
  margin: 0,
};

const addButton: React.CSSProperties = {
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

const gridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
  gap: "24px",
};

const cardStyle: React.CSSProperties = {
  background: "var(--bg-card)",
  borderRadius: "20px",
  overflow: "hidden",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
  display: "flex",
  flexDirection: "column",
};

const accentStrip: React.CSSProperties = {
  height: "6px",
  background: "linear-gradient(90deg, var(--accent-secondary) 0%, var(--accent-primary) 100%)",
  boxShadow: "0 0 10px rgba(251, 191, 36, 0.4)",
};

const contentWrapper: React.CSSProperties = {
  padding: "32px",
  display: "flex",
  flexDirection: "column",
  gap: "32px",
  flex: 1,
  justifyContent: "space-between",
};

const subjectName: React.CSSProperties = {
  fontSize: "24px",
  fontWeight: 700,
  color: "var(--text-primary)",
  marginBottom: "16px",
  letterSpacing: "-0.01em",
  textTransform: "uppercase",
};

const badgeStyle: React.CSSProperties = {
  display: "inline-block",
  padding: "6px 14px",
  fontSize: "13px",
  borderRadius: "8px",
  background: "rgba(251, 191, 36, 0.1)",
  color: "var(--accent-primary)",
  marginBottom: "16px",
  fontWeight: 600,
  border: "1px solid rgba(251, 191, 36, 0.2)",
};

const createdText: React.CSSProperties = {
  fontSize: "14px",
  color: "var(--text-tertiary)",
  margin: 0,
};

const buttonRow: React.CSSProperties = {
  display: "flex",
  gap: "12px",
};

const manageBtn: React.CSSProperties = {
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

const deleteBtn: React.CSSProperties = {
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

const emptyCard: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "64px 32px",
  borderRadius: "20px",
  textAlign: "center",
  border: "1px dashed rgba(255, 255, 255, 0.1)",
  boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
};