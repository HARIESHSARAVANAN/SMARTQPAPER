import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Topic {
  id: number;
  name: string;
}

interface Unit {
  id: number;
  name: string;
  topics: Topic[];
  expanded: boolean;
  newTopicName: string;
}

export default function SubjectBuilder() {
  const navigate = useNavigate();

  const [subjectName, setSubjectName] = useState("");
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [unitName, setUnitName] = useState("");
  const [selectedUnit, setSelectedUnit] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const createSubject = async () => {
    if (!subjectName.trim()) return toast.error("Subject name required");

    try {
      const res = await API.post("/subjects/", {
        name: subjectName.trim(),
      });
      setSubjectId(res.data.id);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Error creating subject");
    }
  };

  const addUnit = async () => {
    if (!unitName.trim() || !subjectId) return toast.error("Unit name required");

    try {
      const res = await API.post(`/subjects/${subjectId}/units`, {
        name: unitName.trim(),
      });

      const newUnit: Unit = {
        ...res.data,
        topics: [],
        expanded: false,
        newTopicName: "",
      };

      setUnits([...units, newUnit]);
      setUnitName("");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Error adding unit");
    }
  };

  const toggleUnit = (unitId: number) => {
    setUnits(
      units.map((u) =>
        u.id === unitId
          ? { ...u, expanded: !u.expanded }
          : { ...u, expanded: false }
      )
    );
  };

  const addTopic = async (unit: Unit) => {
    if (!unit.newTopicName.trim()) return toast.error("Topic name required");

    try {
      const res = await API.post(`/units/${unit.id}/topics`, {
        name: unit.newTopicName.trim(),
      });

      setUnits(
        units.map((u) =>
          u.id === unit.id
            ? {
              ...u,
              topics: [...u.topics, res.data],
              newTopicName: "",
            }
            : u
        )
      );
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Error adding topic");
    }
  };

  const deleteUnit = async (unitId: number) => {
    if (!window.confirm("Delete this unit?")) return;
    await API.delete(`/units/${unitId}`);
    setUnits(units.filter((u) => u.id !== unitId));
  };

  const deleteTopic = async (unitId: number, topicId: number) => {
    if (!window.confirm("Delete this topic?")) return;
    await API.delete(`/topics/${topicId}`);

    setUnits(
      units.map((u) =>
        u.id === unitId
          ? { ...u, topics: u.topics.filter((t) => t.id !== topicId) }
          : u
      )
    );
  };

  const handleUpload = async () => {
    if (!file || !selectedUnit)
      return toast.error("Select unit and CSV file");

    const formData = new FormData();
    formData.append("file", file);

    try {
      await API.post(`/units/${selectedUnit}/upload-csv`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("CSV Uploaded Successfully");
      setFile(null);
      setSelectedUnit(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Upload failed");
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
        .delete-btn {
          transition: all 0.2s ease;
        }
        .delete-btn:hover {
          background: rgba(220, 38, 38, 0.2) !important;
          border-color: rgba(220, 38, 38, 0.5) !important;
          color: var(--text-primary) !important;
        }
        .remove-text-btn {
          transition: all 0.2s ease;
        }
        .remove-text-btn:hover {
          color: #f87171 !important;
          text-shadow: 0 0 8px rgba(239, 68, 68, 0.4);
        }
        .acc-header {
          transition: background 0.2s ease;
        }
        .acc-header:hover {
          background: rgba(255, 255, 255, 0.05);
        }
        .file-input::file-selector-button {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(251, 191, 36, 0.3);
          color: var(--accent-primary);
          padding: 10px 18px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s ease;
          margin-right: 15px;
        }
        .file-input::file-selector-button:hover {
          background: rgba(251, 191, 36, 0.1);
          border-color: rgba(251, 191, 36, 0.5);
        }
      `}</style>

      <div style={headerRow}>
        <div>
          <h1 style={pageTitle}>Subject Builder</h1>
          <p style={subtitle}>Construct subjects, units, and topic banks.</p>
        </div>
      </div>

      <div style={contentGrid}>
        {/* LEFT COLUMN */}
        <div style={colStyle}>

          {/* STEP 1 */}
          <div style={card}>
            <div style={stepBadge}>Step 1</div>
            <h3 style={sectionTitle}>Create Subject</h3>

            <div style={inputGroup}>
              <input
                className="premium-input"
                type="text"
                placeholder="Ex: Advanced Mathematics..."
                value={subjectName}
                disabled={subjectId !== null}
                onChange={(e) => setSubjectName(e.target.value)}
                style={subjectId !== null ? disabledInputStyle : inputStyle}
              />
              {!subjectId && (
                <button className="premium-btn" onClick={createSubject} style={primaryBtn}>
                  Create
                </button>
              )}
            </div>

            {subjectId && (
              <div style={successMessage}>
                <span style={{ marginRight: "8px" }}>✅</span> Subject permanently created
              </div>
            )}
          </div>

          {/* STEP 3 */}
          <div style={{ ...card, opacity: (subjectId && units.length > 0) ? 1 : 0.5, pointerEvents: (subjectId && units.length > 0) ? "auto" : "none" }}>
            <div style={stepBadge}>Step 3</div>
            <h3 style={sectionTitle}>Upload Question Bank (CSV)</h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <select
                className="premium-input"
                value={selectedUnit ?? ""}
                onChange={(e) => setSelectedUnit(Number(e.target.value))}
                style={selectStyle}
              >
                <option value="">-- Assign to Unit --</option>
                {units.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.name}
                  </option>
                ))}
              </select>

              <div style={fileUploadBox}>
                <input
                  className="file-input"
                  type="file"
                  accept=".csv"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  style={{ color: "var(--text-secondary)", fontSize: "14px", width: "100%" }}
                />
              </div>

              <button
                className="ghost-btn"
                onClick={handleUpload}
                style={{ ...auxGhostBtn, width: "100%" }}
              >
                Upload & Process Questions
              </button>
            </div>
          </div>

          <button
            className="ghost-btn"
            onClick={() => navigate("/subjects")}
            style={{ ...auxGhostBtn, width: "100%", marginTop: "10px" }}
          >
            ← Back to Subjects
          </button>

        </div>

        {/* RIGHT COLUMN */}
        <div style={colStyle}>

          {/* STEP 2 */}
          <div style={{ ...card, opacity: subjectId ? 1 : 0.5, pointerEvents: subjectId ? "auto" : "none" }}>
            <div style={stepBadge}>Step 2</div>
            <h3 style={sectionTitle}>Add Units & Topics</h3>

            <div style={{ display: "flex", gap: "12px", marginBottom: "30px" }}>
              <input
                className="premium-input"
                type="text"
                placeholder="Unit Name..."
                value={unitName}
                onChange={(e) => setUnitName(e.target.value)}
                style={inputStyle}
              />
              <button className="ghost-btn" onClick={addUnit} style={auxGhostBtn}>
                + Add Unit
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {units.map((unit) => (
                <div key={unit.id} style={accordion}>

                  <div
                    className="acc-header"
                    style={accordionHeader}
                    onClick={() => toggleUnit(unit.id)}
                  >
                    <span style={{ fontSize: "15px", fontWeight: 700, color: "var(--text-primary)" }}>{unit.name}</span>
                    <span style={{ color: "var(--accent-primary)", transition: "transform 0.3s", transform: unit.expanded ? "rotate(180deg)" : "rotate(0deg)" }}>▼</span>
                  </div>

                  {unit.expanded && (
                    <div style={{ padding: "20px", borderTop: "1px solid rgba(255,255,255,0.05)" }}>

                      <div style={{ display: "flex", gap: "12px", marginBottom: "20px" }}>
                        <input
                          className="premium-input"
                          type="text"
                          placeholder="New topic name..."
                          value={unit.newTopicName}
                          onChange={(e) =>
                            setUnits(
                              units.map((u) =>
                                u.id === unit.id ? { ...u, newTopicName: e.target.value } : u
                              )
                            )
                          }
                          style={{ ...inputStyle, padding: "10px 14px", fontSize: "13px" }}
                        />
                        <button
                          className="ghost-btn"
                          onClick={() => addTopic(unit)}
                          style={{ ...auxGhostBtn, padding: "10px 16px", fontSize: "13px" }}
                        >
                          Add
                        </button>
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "20px" }}>
                        {unit.topics.length === 0 && (
                          <div style={{ fontSize: "13px", color: "var(--text-tertiary)", fontStyle: "italic" }}>No topics yet.</div>
                        )}
                        {unit.topics.map((topic) => (
                          <div key={topic.id} style={topicRow}>
                            <span style={{ color: "var(--text-muted)", fontSize: "14px" }}>{topic.name}</span>
                            <button
                              className="remove-text-btn"
                              onClick={() => deleteTopic(unit.id, topic.id)}
                              style={removeBtn}
                            >
                              ✕ Remove
                            </button>
                          </div>
                        ))}
                      </div>

                      <button className="delete-btn" onClick={() => deleteUnit(unit.id)} style={dangerBtn}>
                        Delete Entire Unit
                      </button>
                    </div>
                  )}

                </div>
              ))}

              {units.length === 0 && subjectId !== null && (
                <div style={{ textAlign: "center", padding: "30px", border: "1px dashed rgba(255,255,255,0.1)", borderRadius: "12px", color: "var(--text-tertiary)" }}>
                  Create a unit using the input above.
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

/* ===== STYLES ===== */

const containerStyle: React.CSSProperties = {
  padding: "24px 16px",
  maxWidth: "1100px",
  margin: "0 auto",
  minHeight: "100vh",
};

const headerRow: React.CSSProperties = {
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

const contentGrid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "32px",
  alignItems: "start"
};

const colStyle: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "32px"
};

const card: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "32px",
  borderRadius: "20px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
  transition: "opacity 0.3s ease"
};

const stepBadge: React.CSSProperties = {
  display: "inline-block",
  background: "rgba(251, 191, 36, 0.1)",
  color: "var(--accent-primary)",
  padding: "4px 10px",
  borderRadius: "6px",
  fontSize: "12px",
  fontWeight: 700,
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  marginBottom: "16px",
  border: "1px solid rgba(251, 191, 36, 0.2)"
};

const sectionTitle: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 700,
  color: "var(--text-primary)",
  marginBottom: "24px",
  letterSpacing: "-0.01em"
};

const inputGroup: React.CSSProperties = {
  display: "flex",
  gap: "12px"
};

const inputStyle: React.CSSProperties = {
  flex: 1,
  padding: "14px 16px",
  borderRadius: "10px",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  background: "rgba(15, 23, 42, 0.5)",
  color: "var(--text-primary)",
  fontSize: "14px",
};

const disabledInputStyle: React.CSSProperties = {
  ...inputStyle,
  background: "rgba(255, 255, 255, 0.02)",
  borderColor: "transparent",
  color: "var(--text-tertiary)",
  cursor: "not-allowed"
};

const selectStyle: React.CSSProperties = {
  ...inputStyle,
  appearance: "none",
  backgroundImage: "url(\"data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e\")",
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 16px center",
  backgroundSize: "16px"
};

const fileUploadBox: React.CSSProperties = {
  background: "rgba(15, 23, 42, 0.3)",
  border: "1px dashed rgba(255,255,255,0.1)",
  padding: "20px",
  borderRadius: "12px",
};

const primaryBtn: React.CSSProperties = {
  background: "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-dark) 100%)",
  border: "none",
  padding: "14px 24px",
  borderRadius: "10px",
  color: "var(--bg-primary)",
  cursor: "pointer",
  fontWeight: 700,
  fontSize: "14px",
  boxShadow: "0 4px 15px rgba(212, 175, 55, 0.2)",
};

const auxGhostBtn: React.CSSProperties = {
  background: "rgba(255, 255, 255, 0.03)",
  color: "var(--text-primary)",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  padding: "14px 20px",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: 600,
  fontSize: "14px"
};

const dangerBtn: React.CSSProperties = {
  width: "100%",
  padding: "12px",
  borderRadius: "10px",
  border: "1px solid rgba(220, 38, 38, 0.3)",
  background: "rgba(220, 38, 38, 0.1)",
  color: "var(--danger)",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
};

const removeBtn: React.CSSProperties = {
  background: "transparent",
  color: "var(--text-secondary)",
  border: "none",
  cursor: "pointer",
  fontSize: "12px",
  fontWeight: 600,
  padding: "4px 8px"
};

const accordion: React.CSSProperties = {
  background: "var(--bg-translucent)",
  border: "1px solid rgba(255, 255, 255, 0.05)",
  borderRadius: "12px",
  overflow: "hidden"
};

const accordionHeader: React.CSSProperties = {
  padding: "16px 20px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  cursor: "pointer",
};

const topicRow: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "12px 16px",
  background: "rgba(255, 255, 255, 0.02)",
  borderRadius: "8px"
};

const successMessage: React.CSSProperties = {
  marginTop: "20px",
  color: "var(--success)",
  fontSize: "14px",
  fontWeight: 600,
  background: "rgba(52, 211, 153, 0.1)",
  padding: "12px 16px",
  borderRadius: "8px",
  border: "1px solid rgba(52, 211, 153, 0.2)",
  display: "inline-flex",
  alignItems: "center"
};