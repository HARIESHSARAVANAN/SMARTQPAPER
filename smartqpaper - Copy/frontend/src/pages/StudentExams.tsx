import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Exam {
  id: number;
  exam_name: string;
  template_type: string;
  duration: number;
  start_time: string;
  end_time: string;
  status: string;
  total_marks: number;
}

interface ExamOverviewResponse {
  upcoming: Exam[];
  live: Exam[];
  completed: Exam[];
}

export default function StudentExams() {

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
      toast.error("Failed to load exams");
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  // START EXAM API
  const startExam = async (examId:number) => {

    try {

      await API.post(`/student/exams/${examId}/start`);

      navigate(`/student/exam/${examId}`);

    } catch(error:any){

      toast.error(error?.response?.data?.detail || "Cannot start exam");

    }

  };

  const renderSection = (title: string, exams: Exam[]) => (
    <div style={{ marginBottom: "50px" }}>
      <h2 style={sectionTitle}>{title}</h2>

      {exams.length === 0 ? (
        <p style={emptyText}>No exams in this category.</p>
      ) : (
        <div style={grid}>
          {exams.map((exam) => {

            const isLive = exam.status === "Live";

            return (
              <div key={exam.id} style={card}>

                <div style={cardHeader}>
                  <h3 style={examTitle}>{exam.exam_name}</h3>
                  <span style={getStatusBadge(exam.status)}>
                    {exam.status}
                  </span>
                </div>

                <div style={metaInfo}>
                  <div><strong>Template:</strong> {exam.template_type}</div>
                  <div><strong>Duration:</strong> {exam.duration} min</div>
                  <div><strong>Total Marks:</strong> {exam.total_marks}</div>

                  <div>
                    <strong>Start:</strong>{" "}
                    {new Date(exam.start_time).toLocaleString()}
                  </div>

                  <div>
                    <strong>End:</strong>{" "}
                    {new Date(exam.end_time).toLocaleString()}
                  </div>

                </div>

                <div style={actionRow}>
                  <button
                    disabled={!isLive}
                    onClick={() => startExam(exam.id)}
                    style={{
                      ...startBtn,
                      opacity: isLive ? 1 : 0.5,
                      cursor: isLive ? "pointer" : "not-allowed",
                    }}
                  >
                    Start Exam
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div style={container}>
      <h1 style={pageTitle}>Attempt Exams</h1>

      {renderSection("Upcoming Exams", data.upcoming)}
      {renderSection("Live Exams", data.live)}
      {renderSection("Completed Exams", data.completed)}

    </div>
  );
}

/* ================= STYLES ================= */

const container: React.CSSProperties = {
  padding: "40px",
  maxWidth: "1200px",
  margin: "0 auto",
};

const pageTitle: React.CSSProperties = {
  fontSize: "28px",
  fontWeight: 700,
  marginBottom: "40px",
};

const sectionTitle: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 600,
  marginBottom: "20px",
};

const grid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
  gap: "25px",
};

const card: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "25px",
  borderRadius: "16px",
  border: "1px solid var(--border-color)",
  boxShadow: "0 8px 25px rgba(0,0,0,0.05)",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
};

const cardHeader: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "15px",
};

const examTitle: React.CSSProperties = {
  fontSize: "16px",
  fontWeight: 600,
};

const metaInfo: React.CSSProperties = {
  fontSize: "14px",
  lineHeight: "22px",
  color: "var(--text-muted)",
  marginBottom: "20px",
};

const actionRow: React.CSSProperties = {
  display: "flex",
  gap: "10px",
};

const startBtn: React.CSSProperties = {
  flex: 1,
  background: "var(--accent-primary)",
  color: "var(--bg-card)",
  border: "none",
  padding: "10px",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: 500,
};

const emptyText: React.CSSProperties = {
  color: "#9ca3af",
  fontSize: "14px",
};

const getStatusBadge = (status: string): React.CSSProperties => {

  const base = {
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: 600,
    color: "var(--bg-card)",
  };

  if (status === "Upcoming") return { ...base, background: "var(--accent-primary)" };
  if (status === "Live") return { ...base, background: "#f59e0b" };

  return { ...base, background: "var(--text-secondary)" };
};