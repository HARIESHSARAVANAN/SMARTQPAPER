import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Subject {
  id: number;
  name: string;
}

export default function ExamBuilder() {
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [examName, setExamName] = useState("");
  const [templateType, setTemplateType] = useState("CAT1");
  const [subjectId, setSubjectId] = useState<number | "">("");
  const [duration, setDuration] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchSubjects = async () => {
    try {
      const response = await API.get("/subjects");
      setSubjects(response.data);
    } catch (error) {
      console.error("Failed to load subjects", error);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleSubmit = async () => {
    if (!examName.trim()) return toast.error("Exam name is required");
    if (!subjectId) return toast.error("Select subject");
    if (!duration || Number(duration) <= 0)
      return toast.error("Duration must be positive");
    if (!startTime || !endTime)
      return toast.error("Start and End time required");

    if (new Date(endTime) <= new Date(startTime))
      return toast.error("End time must be greater than Start time");

    setLoading(true);

    try {
      // CONVERT LOCAL TIME → UTC ISO STRING
      const startUTC = new Date(startTime).toISOString();
      const endUTC = new Date(endTime).toISOString();

      const response = await API.post("/exams", {
        exam_name: examName.trim(),
        template_type: templateType,
        subject_id: subjectId,
        duration: Number(duration),
        start_time: startUTC,
        end_time: endUTC,
      });

      navigate(`/exams/${response.data.id}`);
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || "Failed to create exam");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <style>{`
        .premium-input {
          transition: all 0.2s ease;
        }
        .premium-input:focus {
          outline: none;
          border-color: var(--accent-primary) !important;
          box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.15) !important;
        }
        .premium-btn {
          transition: all 0.3s ease;
        }
        .premium-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(212, 175, 55, 0.3) !important;
          color: var(--bg-primary) !important;
        }
        .premium-btn:active:not(:disabled) {
          transform: translateY(0px);
        }
        .premium-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        .ghost-btn {
          transition: all 0.2s ease;
        }
        .ghost-btn:hover {
          background: rgba(255, 255, 255, 0.1) !important;
          border-color: rgba(255, 255, 255, 0.2) !important;
        }
        ::-webkit-calendar-picker-indicator {
          filter: invert(1);
          cursor: pointer;
          opacity: 0.6;
        }
        ::-webkit-calendar-picker-indicator:hover {
          opacity: 1;
        }
      `}</style>

      <div style={cardStyle}>
        <h2 style={titleStyle}>Create New Exam 🚀</h2>
        <p style={subtitleStyle}>Configure the exam pattern, timing, and properties.</p>

        <div style={formGrid}>

          <div style={fieldGroup}>
            <label style={labelStyle}>Exam Name</label>
            <input
              className="premium-input"
              type="text"
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
              style={inputStyle}
              placeholder="Ex: Fundamentals of AI - Midterm"
            />
          </div>

          <div style={rowSplit}>
            <div style={fieldGroup}>
              <label style={labelStyle}>Template Type</label>
              <select
                className="premium-input"
                value={templateType}
                onChange={(e) => setTemplateType(e.target.value)}
                style={selectStyle}
              >
                <option value="CAT1">CAT 1</option>
                <option value="CAT2">CAT 2</option>
                <option value="SEM">SEM</option>
              </select>
            </div>

            <div style={fieldGroup}>
              <label style={labelStyle}>Duration (Minutes)</label>
              <input
                className="premium-input"
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                style={inputStyle}
                placeholder="Ex: 90"
              />
            </div>
          </div>

          <div style={fieldGroup}>
            <label style={labelStyle}>Subject Base</label>
            <select
              className="premium-input"
              value={subjectId}
              onChange={(e) => setSubjectId(Number(e.target.value))}
              style={selectStyle}
            >
              <option value="">-- Assign to Subject --</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div style={rowSplit}>
            <div style={fieldGroup}>
              <label style={labelStyle}>Start Time</label>
              <input
                className="premium-input"
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div style={fieldGroup}>
              <label style={labelStyle}>End Time</label>
              <input
                className="premium-input"
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

        </div>

        <div style={buttonRow}>
          <button className="ghost-btn" style={ghostBtnStyle} onClick={() => navigate("/exams")}>
            Cancel
          </button>

          <button className="premium-btn" style={premiumBtnStyle} onClick={handleSubmit} disabled={loading}>
            {loading ? "Initializing..." : "Publish Exam"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================
   STYLES
============================ */

const containerStyle: React.CSSProperties = {
  padding: "40px 16px",
  maxWidth: "800px",
  margin: "0 auto",
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-start"
};

const cardStyle: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "40px 48px",
  borderRadius: "24px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
  width: "100%"
};

const titleStyle: React.CSSProperties = {
  fontSize: "28px",
  fontWeight: 800,
  color: "var(--text-primary)",
  margin: "0 0 8px 0",
  letterSpacing: "-0.01em",
};

const subtitleStyle: React.CSSProperties = {
  color: "var(--text-secondary)",
  fontSize: "15px",
  margin: "0 0 32px 0",
};

const formGrid: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "24px"
};

const rowSplit: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "24px"
};

const fieldGroup: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
};

const labelStyle: React.CSSProperties = {
  color: "var(--text-muted)",
  fontWeight: 600,
  fontSize: "14px",
  letterSpacing: "0.02em"
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "14px 16px",
  borderRadius: "12px",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  background: "rgba(15, 23, 42, 0.5)",
  color: "var(--text-primary)",
  fontSize: "15px",
  colorScheme: "dark" // Fixes dark mode datetime dropdowns natively
};

const selectStyle: React.CSSProperties = {
  ...inputStyle,
  appearance: "none",
  backgroundImage: "url(\"data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e\")",
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 16px center",
  backgroundSize: "16px"
};

const buttonRow: React.CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
  gap: "16px",
  marginTop: "40px",
  paddingTop: "24px",
  borderTop: "1px solid rgba(255,255,255,0.05)"
};

const ghostBtnStyle: React.CSSProperties = {
  background: "rgba(255, 255, 255, 0.03)",
  color: "var(--text-primary)",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  padding: "12px 24px",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: "15px"
};

const premiumBtnStyle: React.CSSProperties = {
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