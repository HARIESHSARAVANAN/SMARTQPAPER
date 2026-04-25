import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Question {
  id: number;
  question_text: string;
  marks: number;
  unit_number: number;
}

interface Section {
  section_name: string;
  questions: Question[];
}

interface PreviewData {
  exam_id: number;
  exam_name: string;
  template_type: string;
  total_marks: number;
  sections: Section[];
}

interface QuestionBankItem {
  id: number;
  question_text: string;
  difficulty: string;
  unit_id: number;
}

interface QuestionDbData {
  difficulty: string;
  unit_number: number;
}

export default function ExamPreview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [textToQuestion, setTextToQuestion] = useState<Record<string, QuestionDbData>>({});

  const fetchPreviewAndQuestions = async () => {
    try {
      // 1. Fetch the exam preview layout
      const previewRes = await API.get(`/exams/${id}/preview`);
      setPreview(previewRes.data);

      // 2. Fetch the base exam to locate subject_id
      const examRes = await API.get(`/exams/${id}`);
      const subjectId = examRes.data.subject_id;

      // 3. Fetch all units for this subject
      const unitsRes = await API.get(`/subjects/${subjectId}/units`);
      const units = unitsRes.data;

      // 4. Fetch all questions concurrently for every unit block
      const questionPromises = units.map((u: any) => API.get(`/units/${u.id}/questions`));
      const allQResponses = await Promise.all(questionPromises);

      // 5. Index the difficulties and units securely keyed to standard text without prefix tags
      const txtMap: Record<string, QuestionDbData> = {};
      const unitIdMap: Record<number, number> = {};

      units.forEach((u: any, index: number) => {
        // Backend orders units by unit_number ascending (1, 2, 3...)
        // Since UnitResponse schema drops unit_number, we can securely derive it sequentially
        unitIdMap[u.id] = index + 1;
      });

      allQResponses.forEach(response => {
        response.data.forEach((q: QuestionBankItem) => {
          txtMap[q.question_text.trim()] = {
            difficulty: q.difficulty,
            unit_number: unitIdMap[q.unit_id],
          };
        });
      });
      setTextToQuestion(txtMap);

    } catch (error: any) {
      toast.error(error?.response?.data?.detail || "Preview generation failed");
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    try {
      const response = await API.get(`/exams/${id}/download`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", `exam_${id}.pdf`);

      document.body.appendChild(link);
      link.click();
      link.remove();

    } catch (error: any) {
      toast.error("Failed to download PDF");
    }
  };

  useEffect(() => {
    fetchPreviewAndQuestions();
  }, [id]);

  if (loading) {
    return <div style={{ padding: "40px", color: "var(--text-secondary)", textAlign: "center" }}>Rendering Premium Preview...</div>;
  }

  if (!preview) {
    return <div style={{ padding: "40px", color: "var(--danger)", textAlign: "center" }}>No preview layout available.</div>;
  }

  return (
    <div style={container}>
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
          color: var(--text-primary) !important;
        }
        .section-hover {
          transition: all 0.2s ease;
          padding: 12px 0;
          border-radius: 8px;
        }
        .section-hover:hover {
          background: rgba(255, 255, 255, 0.02);
          padding: 12px;
          margin: 0 -12px;
        }
      `}</style>

      <div style={headerRow}>
        <button className="ghost-btn" style={backBtnStyle} onClick={() => navigate(`/exams/${id}`)}>
          ← Back
        </button>
      </div>

      <div style={paper}>
        {/* HEADER */}
        <div style={header}>
          <h2 style={collegeTitle}>SRM Valliammai Engineering College</h2>
          <h3 style={examTitle}>{preview.exam_name}</h3>

          <div style={badgeRow}>
            <span style={badgeStyle}>Template: {preview.template_type}</span>
            <span style={badgeStyle}>Total Marks: {preview.total_marks}</span>
          </div>
        </div>

        <hr style={divider} />

        {/* SECTIONS */}
        <div style={{ padding: "10px 0" }}>
          {preview.sections.map((section, sIndex) => (
            <div key={sIndex} style={{ marginBottom: "50px" }}>

              <div style={sectionHeaderWrapper}>
                <h3 style={sectionTitle}>{section.section_name}</h3>

                {/* Academic Columns Header */}
                <div style={academicColumnHeader}>
                  <div style={{ width: "45px", textAlign: "right" }}>Marks</div>
                  <div style={{ width: "50px", textAlign: "center" }}>BTLs</div>
                  <div style={{ width: "40px", textAlign: "center" }}>COs</div>
                </div>
              </div>

              <div style={{ marginTop: "8px" }}>
                {section.questions.map((q) => {
                  const orSplit = q.question_text.split("\n     OR\n");

                  if (orSplit.length === 2) {
                    const partA = orSplit[0];
                    const partB = orSplit[1].trimStart();

                    const cleanA = partA.replace(/^Q\d+\.\s*\(a\)\s*/, "").trim();
                    const cleanB = partB.replace(/^\(b\)\s*/, "").trim();

                    const dataA = textToQuestion[cleanA] || { difficulty: "UNKNOWN", unit_number: q.unit_number };
                    const dataB = textToQuestion[cleanB] || { difficulty: "UNKNOWN", unit_number: q.unit_number };

                    const btlDisplayA = dataA.difficulty.toUpperCase();
                    const btlDisplayB = dataB.difficulty.toUpperCase();

                    const coValueA = `CO${dataA.unit_number}`;
                    const coValueB = `CO${dataB.unit_number}`;

                    return (
                      <div key={q.id} className="section-hover" style={{ ...questionRow, flexDirection: "column", gap: "12px", padding: "12px 12px 12px 0" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", width: "100%", gap: "24px" }}>
                          <div style={questionText}>{partA}</div>
                          <div style={academicSpecs}>
                            <div style={marks}>({q.marks})</div>
                            <div style={btlBadge}>{btlDisplayA}</div>
                            <div style={coBadge}>{coValueA}</div>
                          </div>
                        </div>

                        <div style={{ width: "100%", textAlign: "center", color: "var(--text-secondary)", fontWeight: 700, fontSize: "14px" }}>
                          OR
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", width: "100%", gap: "24px" }}>
                          <div style={questionText}>{partB}</div>
                          <div style={academicSpecs}>
                            <div style={marks}>({q.marks})</div>
                            <div style={btlBadge}>{btlDisplayB}</div>
                            <div style={coBadge}>{coValueB}</div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  // Default single question rendering
                  const cleanDefault = q.question_text.replace(/^Q\d+\.\s*/, "").trim();
                  const dataDefault = textToQuestion[cleanDefault] || { difficulty: "UNKNOWN", unit_number: q.unit_number };

                  const btlDisplay = dataDefault.difficulty.toUpperCase();
                  const coValue = `CO${dataDefault.unit_number}`;

                  return (
                    <div key={q.id} className="section-hover" style={questionRow}>
                      <div style={questionText}>
                        {q.question_text}
                      </div>

                      <div style={academicSpecs}>
                        <div style={marks}>({q.marks})</div>
                        <div style={btlBadge}>{btlDisplay}</div>
                        <div style={coBadge}>{coValue}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div style={buttonRow}>
        <button
          className="premium-btn"
          style={primaryBtn}
          onClick={downloadPDF}
        >
          Download PDF Document
        </button>
      </div>
    </div>
  );
}

/* ================= STYLES ================= */

const container: React.CSSProperties = {
  padding: "40px 16px",
  maxWidth: "1000px",
  margin: "0 auto",
  minHeight: "100vh"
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

const paper: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "60px 80px",
  borderRadius: "2px", // Square borders feel more like real A4 paper
  border: "1px solid rgba(255, 255, 255, 0.05)",
  boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
  marginBottom: "30px",
  color: "var(--text-bright)"
};

const header: React.CSSProperties = {
  textAlign: "center",
};

const collegeTitle: React.CSSProperties = {
  fontSize: "24px",
  fontWeight: 800,
  marginBottom: "8px",
  color: "var(--text-primary)",
  letterSpacing: "0.02em"
};

const examTitle: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 600,
  marginBottom: "16px",
  color: "var(--text-muted)"
};

const badgeRow: React.CSSProperties = {
  display: "inline-flex",
  gap: "12px",
  justifyContent: "center"
};

const badgeStyle: React.CSSProperties = {
  background: "rgba(15, 23, 42, 0.5)",
  border: "1px solid rgba(255, 255, 255, 0.05)",
  padding: "4px 12px",
  borderRadius: "6px",
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text-secondary)"
};

const divider: React.CSSProperties = {
  margin: "35px 0",
  border: "none",
  borderTop: "2px solid rgba(255, 255, 255, 0.1)"
};

const sectionHeaderWrapper: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-end",
  borderBottom: "1px solid rgba(251, 191, 36, 0.2)",
  paddingBottom: "8px",
  marginBottom: "16px",
};

const sectionTitle: React.CSSProperties = {
  fontSize: "18px",
  fontWeight: 700,
  color: "var(--accent-primary)", // Golden section headers
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  margin: 0
};

const academicColumnHeader: React.CSSProperties = {
  display: "flex",
  gap: "16px",
  fontSize: "13px",
  fontWeight: 700,
  color: "var(--text-secondary)",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};

const questionRow: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  fontSize: "15px",
  lineHeight: "1.6",
  color: "var(--text-muted)",
  gap: "24px"
};

const questionText: React.CSSProperties = {
  flex: 1,
  whiteSpace: "pre-line",
};

const academicSpecs: React.CSSProperties = {
  display: "flex",
  gap: "16px",
  alignItems: "flex-start",
  paddingTop: "2px"
};

const marks: React.CSSProperties = {
  fontWeight: 700,
  color: "var(--text-secondary)",
  width: "45px",
  textAlign: "right"
};

const btlBadge: React.CSSProperties = {
  fontWeight: 700,
  color: "var(--accent-primary)",
  width: "50px",
  textAlign: "center"
};

const coBadge: React.CSSProperties = {
  fontWeight: 700,
  color: "var(--success)",
  width: "40px",
  textAlign: "center"
};

const buttonRow: React.CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
};

const primaryBtn: React.CSSProperties = {
  background: "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-dark) 100%)",
  color: "var(--bg-primary)",
  border: "none",
  padding: "14px 28px",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: 700,
  fontSize: "15px",
  boxShadow: "0 4px 15px rgba(212, 175, 55, 0.2)",
};