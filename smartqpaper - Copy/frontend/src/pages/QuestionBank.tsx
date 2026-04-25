import { useEffect, useState } from "react";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Subject {
  id: number;
  name: string;
}

interface Unit {
  id: number;
  name: string;
  subject_id: number;
}

interface Topic {
  id: number;
  name: string;
  unit_id: number;
}

interface Question {
  id: number;
  question_text: string;
  marks: number;
  difficulty: string;
  subject_id: number;
  unit_id: number;
  topic_id: number;
}

export default function QuestionBank() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);

  const [selectedSubject, setSelectedSubject] = useState<number | "">("");
  const [selectedUnit, setSelectedUnit] = useState<number | "">("");
  const [selectedTopic, setSelectedTopic] = useState<number | "">("");

  const [questionText, setQuestionText] = useState("");
  const [difficulty, setDifficulty] = useState("easy");
  const [marks, setMarks] = useState(2);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const token = localStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  useEffect(() => {
    fetchSubjects();
    fetchUnits();
    fetchTopics();
    fetchQuestions();
  }, []);

  const fetchSubjects = async () => {
    const res = await API.get("/subjects", config);
    setSubjects(res.data);
  };

  const fetchUnits = async () => {
    const res = await API.get("/units", config);
    setUnits(res.data);
  };

  const fetchTopics = async () => {
    const res = await API.get("/topics", config);
    setTopics(res.data);
  };

  const fetchQuestions = async () => {
    const res = await API.get("/question-bank", config);
    setQuestions(res.data);
  };

  const createQuestion = async () => {
    if (!selectedSubject || !selectedUnit || !selectedTopic || !questionText) {
      toast.error("Fill all fields");
      return;
    }

    await API.post(
      "/question-bank",
      {
        question_text: questionText,
        marks,
        difficulty,
        subject_id: selectedSubject,
        unit_id: selectedUnit,
        topic_id: selectedTopic,
      },
      config
    );

    setQuestionText("");
    fetchQuestions();
  };

  const deleteQuestion = async (id: number) => {
    await API.delete(`/question-bank/${id}`, config);
    fetchQuestions();
  };

  const uploadCSV = async () => {
    if (!selectedFile) {
      toast.error("Please select a CSV file");
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      setUploading(true);

      const res = await API.post(
        "/upload-question-bank",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      toast.success(
        `Upload Successful! Total Inserted: ${res.data.total_inserted}`
      );

      setSelectedFile(null);
      fetchQuestions();
    } catch (error) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const filteredUnits = units.filter(
    (u) => u.subject_id === selectedSubject
  );

  const filteredTopics = topics.filter(
    (t) => t.unit_id === selectedUnit
  );

  const getName = (list: any[], id: number) =>
    list.find((item) => item.id === id)?.name || "Unknown";

  return (
    <div style={containerStyle}>
      <style>{`
        .premium-input:focus {
          border-color: var(--accent-primary) !important;
          box-shadow: 0 0 0 3px rgba(251, 191, 36, 0.15) !important;
          background: var(--bg-primary) !important;
        }
        .premium-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(212, 175, 55, 0.4) !important;
        }
        .premium-btn:active:not(:disabled) {
          transform: translateY(0px);
        }
        .delete-btn:hover {
          background: var(--danger-dark) !important;
          box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3) !important;
        }
        .table-row {
          transition: background 0.2s ease;
        }
        .table-row:hover {
          background: rgba(255, 255, 255, 0.04) !important;
        }
        .file-input::file-selector-button {
          padding: 8px 16px;
          border-radius: 8px;
          border: 1px solid rgba(212, 175, 55, 0.5);
          background: rgba(251, 191, 36, 0.1);
          color: var(--accent-primary);
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          margin-right: 16px;
        }
        .file-input::file-selector-button:hover {
          background: rgba(251, 191, 36, 0.2);
        }
      `}</style>

      <div style={headerStyle}>
        <h1 style={titleStyle}>Question Bank</h1>
        <p style={subtitleStyle}>Manage and expand your centralized repository of academic questions.</p>
      </div>

      <div style={panelsWrapper}>

        {/* Manual Add Section */}
        <div style={panelStyle}>
          <h2 style={panelTitleStyle}>Add Question Manually</h2>
          <div style={formGrid}>

            <div style={inputGroup}>
              <label style={labelStyle}>Subject</label>
              <select
                className="premium-input"
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(Number(e.target.value))}
                style={inputStyle}
              >
                <option value="">Select Subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div style={inputGroup}>
              <label style={labelStyle}>Unit</label>
              <select
                className="premium-input"
                value={selectedUnit}
                onChange={(e) => setSelectedUnit(Number(e.target.value))}
                style={inputStyle}
              >
                <option value="">Select Unit</option>
                {filteredUnits.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>

            <div style={inputGroup}>
              <label style={labelStyle}>Topic</label>
              <select
                className="premium-input"
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(Number(e.target.value))}
                style={inputStyle}
              >
                <option value="">Select Topic</option>
                {filteredTopics.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            <div style={inputGroup}>
              <label style={labelStyle}>Difficulty</label>
              <select
                className="premium-input"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                style={inputStyle}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div style={inputGroup}>
              <label style={labelStyle}>Marks</label>
              <input
                className="premium-input"
                type="number"
                value={marks}
                onChange={(e) => setMarks(Number(e.target.value))}
                style={inputStyle}
                min={1}
              />
            </div>

            <div style={{ ...inputGroup, gridColumn: "1 / -1" }}>
              <label style={labelStyle}>Question Content</label>
              <textarea
                className="premium-input"
                placeholder="Enter the full question text here..."
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                style={{ ...inputStyle, minHeight: "100px", resize: "vertical" }}
              />
            </div>

            <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
              <button className="premium-btn" onClick={createQuestion} style={buttonStyle}>
                Add Question to Bank
              </button>
            </div>
          </div>
        </div>

        {/* CSV Upload Section */}
        <div style={panelStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <h2 style={panelTitleStyle}>Bulk Upload (CSV)</h2>
              <p style={helperTextStyle}>
                Format required: <code>question_text, marks, difficulty, subject_id, unit_id, topic_id</code>
              </p>
            </div>
            <div style={{ background: "rgba(251, 191, 36, 0.1)", padding: "12px", borderRadius: "12px" }}>
              <span style={{ fontSize: "24px" }}>📁</span>
            </div>
          </div>

          <div style={{ marginTop: "24px", display: "flex", flexDirection: "column", gap: "20px" }}>
            <input
              className="file-input"
              type="file"
              accept=".csv"
              onChange={(e) => {
                if (e.target.files) {
                  setSelectedFile(e.target.files[0]);
                }
              }}
              style={{ color: "var(--text-secondary)", fontSize: "14px" }}
            />

            <button
              className="premium-btn"
              onClick={uploadCSV}
              disabled={uploading}
              style={{ ...buttonStyle, opacity: uploading ? 0.7 : 1, width: "100%" }}
            >
              {uploading ? "Processing CSV..." : "Upload & Sync CSV"}
            </button>
          </div>
        </div>
      </div>

      {/* Database Table Section */}
      <div style={{ ...panelStyle, marginTop: "24px" }}>
        <h2 style={{ ...panelTitleStyle, marginBottom: "20px" }}>Question Database</h2>

        <div style={tableWrapper}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Question</th>
                <th style={thStyle}>Subject</th>
                <th style={thStyle}>Unit</th>
                <th style={thStyle}>Topic</th>
                <th style={thStyle}>Difficulty</th>
                <th style={thStyle}>Marks</th>
                <th style={{ ...thStyle, textAlign: "right" }}>Action</th>
              </tr>
            </thead>

            <tbody>
              {questions.length === 0 ? (
                <tr>
                  <td colSpan={7} style={emptyTableStyle}>No questions found in the database.</td>
                </tr>
              ) : null}

              {questions.map((q) => (
                <tr key={q.id} className="table-row">
                  <td style={{ ...tdStyle, maxWidth: "300px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontWeight: 500 }}>
                    {q.question_text}
                  </td>
                  <td style={tdStyle}>
                    <span style={badgeStyle}>{getName(subjects, q.subject_id)}</span>
                  </td>
                  <td style={tdStyle}>{getName(units, q.unit_id)}</td>
                  <td style={tdStyle}>{getName(topics, q.topic_id)}</td>
                  <td style={tdStyle}>
                    <span style={{
                      ...difficultyBadge,
                      color: q.difficulty.toLowerCase() === 'hard' ? 'var(--danger)' : q.difficulty.toLowerCase() === 'medium' ? '#f59e0b' : 'var(--success-dark)'
                    }}>
                      {q.difficulty}
                    </span>
                  </td>
                  <td style={tdStyle}>{q.marks}</td>
                  <td style={{ ...tdStyle, textAlign: "right" }}>
                    <button
                      className="delete-btn"
                      onClick={() => deleteQuestion(q.id)}
                      style={deleteButtonStyle}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ===== Premium UI Styles ===== */

const containerStyle: React.CSSProperties = {
  maxWidth: "1200px",
  margin: "0 auto",
  padding: "24px",
  background: "var(--bg-primary)",
  minHeight: "100vh"
};

const headerStyle: React.CSSProperties = {
  marginBottom: "36px"
};

const titleStyle: React.CSSProperties = {
  fontSize: "32px",
  fontWeight: 800,
  color: "var(--text-primary)",
  margin: "0 0 8px 0",
  letterSpacing: "-0.01em"
};

const subtitleStyle: React.CSSProperties = {
  fontSize: "16px",
  color: "var(--text-secondary)",
  margin: 0
};

const panelsWrapper: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
  gap: "24px"
};

const panelStyle: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "32px",
  borderRadius: "20px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  boxShadow: "0 10px 30px rgba(0,0,0,0.3)"
};

const panelTitleStyle: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 700,
  color: "var(--text-primary)",
  margin: "0 0 24px 0",
  letterSpacing: "-0.01em"
};

const helperTextStyle: React.CSSProperties = {
  fontSize: "13px",
  color: "var(--text-secondary)",
  margin: "8px 0 0 0",
  lineHeight: "1.5"
};

/* FORM STYLES */

const formGrid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: "20px"
};

const inputGroup: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "8px"
};

const labelStyle: React.CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text-muted)",
  textTransform: "uppercase",
  letterSpacing: "0.05em"
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 16px",
  borderRadius: "12px",
  border: "1px solid var(--border-color)",
  background: "rgba(15, 23, 42, 0.5)",
  color: "var(--text-primary)",
  fontSize: "15px",
  outline: "none",
  transition: "all 0.2s ease",
  boxSizing: "border-box",
  appearance: "auto"
};

/* BUTTONS */

const buttonStyle: React.CSSProperties = {
  padding: "12px 24px",
  background: "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-dark) 100%)",
  border: "none",
  color: "var(--bg-primary)",
  fontWeight: 700,
  fontSize: "15px",
  borderRadius: "12px",
  cursor: "pointer",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  boxShadow: "0 4px 12px rgba(212, 175, 55, 0.2)"
};

const deleteButtonStyle: React.CSSProperties = {
  padding: "8px 16px",
  background: "rgba(220, 38, 38, 0.1)",
  border: "1px solid rgba(220, 38, 38, 0.3)",
  color: "var(--danger)",
  fontWeight: 600,
  fontSize: "13px",
  borderRadius: "8px",
  cursor: "pointer",
  transition: "all 0.2s ease"
};

/* TABLE STYLES */

const tableWrapper: React.CSSProperties = {
  overflowX: "auto",
  borderRadius: "12px",
  border: "1px solid var(--border-color)"
};

const tableStyle: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
  background: "var(--bg-secondary)",
};

const thStyle: React.CSSProperties = {
  padding: "16px",
  textAlign: "left" as const,
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text-secondary)",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  borderBottom: "1px solid var(--border-color)",
  background: "var(--bg-translucent)"
};

const tdStyle: React.CSSProperties = {
  padding: "16px",
  borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
  color: "var(--text-muted)",
  fontSize: "14px",
  verticalAlign: "middle"
};

const emptyTableStyle: React.CSSProperties = {
  padding: "48px",
  textAlign: "center",
  color: "var(--text-secondary)",
  fontSize: "15px"
};

/* UI BADGES */

const badgeStyle: React.CSSProperties = {
  background: "rgba(251, 191, 36, 0.1)",
  color: "var(--accent-primary)",
  padding: "4px 10px",
  borderRadius: "6px",
  fontWeight: 600,
  fontSize: "12px"
};

const difficultyBadge: React.CSSProperties = {
  textTransform: "capitalize",
  fontWeight: 600,
  fontSize: "13px"
};
