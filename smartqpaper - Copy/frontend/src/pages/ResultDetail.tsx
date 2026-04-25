import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Question {
  question_no: number;
  marks_obtained: number;
  max_marks: number;
}

interface ResultDetailType {
  exam_name: string;
  pattern: string;
  total_marks: number;
  student_score: number;
  status: string;
  questions: Question[];
}

export default function ResultDetail() {

  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();

  const [result, setResult] = useState<ResultDetailType | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchResult = async () => {

    try {

      const response = await API.get(`/results/${examId}`);

      const sortedQuestions = response.data.questions.sort(
        (a: Question, b: Question) => a.question_no - b.question_no
      );

      setResult({
        ...response.data,
        questions: sortedQuestions
      });

    } catch {

      toast.error("Failed to load result");

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchResult();
  }, []);

  if (loading) {
    return <div style={{ padding: "40px" }}>Loading result...</div>;
  }

  if (!result) {
    return <div style={{ padding: "40px" }}>Result not found</div>;
  }

  const percentage =
    result.total_marks > 0
      ? ((result.student_score / result.total_marks) * 100).toFixed(2)
      : "0";

  const partA = result.questions.filter(q => q.max_marks === 2);
  const partB = result.questions.filter(q => q.max_marks === 13);
  const partC = result.questions.filter(q => q.max_marks === 15);

  const calcScore = (questions: Question[]) => {

    const score = questions.reduce((sum, q) => sum + q.marks_obtained, 0);
    const total = questions.reduce((sum, q) => sum + q.max_marks, 0);

    return `${score} / ${total}`;
  };

  const renderRows = (questions: Question[]) => {

    return questions.map((q, index) => {

      let markColor = "var(--danger)";

      if (q.marks_obtained === q.max_marks) {
        markColor = "var(--success)";
      } else if (q.marks_obtained > 0) {
        markColor = "#f59e0b";
      }

      return (
        <tr key={index}>
          <td style={td}>Q{index + 1}</td>

          <td style={{ ...td, color: markColor, fontWeight: 600 }}>
            {q.marks_obtained}
          </td>

          <td style={td}>{q.max_marks}</td>
        </tr>
      );

    });
  };

  return (

    <div style={container}>

      <h1 style={title}>Exam Result</h1>

      <div style={summaryCard}>

        <p><strong>Exam:</strong> {result.exam_name}</p>
        <p><strong>Pattern:</strong> {result.pattern}</p>
        <p><strong>Total Marks:</strong> {result.total_marks}</p>

        <p><strong>Your Score:</strong> {result.student_score}</p>
        <p><strong>Percentage:</strong> {percentage}%</p>

        <div style={progressBarBackground}>
          <div
            style={{
              ...progressBarFill,
              width: `${percentage}%`
            }}
          />
        </div>

        <p>
          <strong>Status:</strong>{" "}
          <span
            style={{
              fontWeight: 600,
              color: result.status === "Pass" ? "var(--success)" : (result.status === "Pending" ? "var(--accent-primary)" : "var(--danger)")
            }}
          >
            {result.status}
          </span>
        </p>

        <button
          style={aiButton}
          onClick={() => navigate(`/ai-result/${examId}`)}
        >
          Ask AI About My Result
        </button>

      </div>

      <div style={summaryCard}>

        <h3>Section Score</h3>

        <p>Part A Score: {calcScore(partA)}</p>
        <p>Part B Score: {calcScore(partB)}</p>
        <p>Part C Score: {calcScore(partC)}</p>

      </div>

      {partA.length > 0 && (
        <div style={sectionCard}>
          <h3 style={sectionTitle}>PART A</h3>

          <table style={table}>
            <thead>
              <tr>
                <th style={th}>Question</th>
                <th style={th}>Marks Obtained</th>
                <th style={th}>Max Marks</th>
              </tr>
            </thead>

            <tbody>{renderRows(partA)}</tbody>

          </table>
        </div>
      )}

      {partB.length > 0 && (
        <div style={sectionCard}>
          <h3 style={sectionTitle}>PART B</h3>

          <table style={table}>
            <thead>
              <tr>
                <th style={th}>Question</th>
                <th style={th}>Marks Obtained</th>
                <th style={th}>Max Marks</th>
              </tr>
            </thead>

            <tbody>{renderRows(partB)}</tbody>

          </table>
        </div>
      )}

      {partC.length > 0 && (
        <div style={sectionCard}>
          <h3 style={sectionTitle}>PART C</h3>

          <table style={table}>
            <thead>
              <tr>
                <th style={th}>Question</th>
                <th style={th}>Marks Obtained</th>
                <th style={th}>Max Marks</th>
              </tr>
            </thead>

            <tbody>{renderRows(partC)}</tbody>

          </table>
        </div>
      )}

    </div>

  );
}

const container: React.CSSProperties = {
  padding: "40px",
  maxWidth: "1100px",
  margin: "0 auto"
};

const title: React.CSSProperties = {
  fontSize: "28px",
  fontWeight: 700,
  marginBottom: "20px"
};

const summaryCard: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "20px",
  borderRadius: "12px",
  border: "1px solid var(--border-color)",
  marginBottom: "25px",
  boxShadow: "0 4px 10px rgba(0,0,0,0.05)"
};

const sectionCard: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "20px",
  borderRadius: "12px",
  border: "1px solid var(--border-color)",
  marginBottom: "25px",
  boxShadow: "0 4px 10px rgba(0,0,0,0.05)"
};

const sectionTitle: React.CSSProperties = {
  fontSize: "18px",
  fontWeight: 700,
  marginBottom: "10px"
};

const table: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse"
};

const th: React.CSSProperties = {
  padding: "10px",
  borderBottom: "1px solid var(--border-color)",
  textAlign: "left"
};

const td: React.CSSProperties = {
  padding: "10px",
  borderBottom: "1px solid var(--border-color)"
};

const progressBarBackground: React.CSSProperties = {
  width: "100%",
  height: "14px",
  background: "var(--border-hover)",
  borderRadius: "8px",
  marginTop: "10px"
};

const progressBarFill: React.CSSProperties = {
  height: "100%",
  background: "#2563eb",
  borderRadius: "8px"
};

const aiButton: React.CSSProperties = {
  marginTop: "15px",
  padding: "10px 16px",
  background: "#2563eb",
  color: "var(--text-primary)",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer"
};