import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Result {
  exam_id: number;
  exam_name: string;
  pattern: string;
  total_marks: number;
  student_score: number;
  status: string;
}

export default function StudentResults() {

  const navigate = useNavigate();

  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchResults = async () => {

    try {

      const response = await API.get("/results");
      setResults(response.data);

    } catch {

      toast.error("Failed to load results");

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchResults();
  }, []);

  if (loading) {
    return <div style={{ padding: "40px" }}>Loading results...</div>;
  }

  return (

    <div style={container}>

      <h1 style={title}>Results</h1>

      {results.length === 0 ? (
        <p style={{ color: "var(--text-secondary)", fontSize: "16px", marginTop: "20px" }}>
          You have no submitted or evaluated exams yet. Complete an exam to view your results!
        </p>
      ) : (
        <div style={grid}>
          {results.map((r) => (
            <div key={r.exam_id} style={card}>
              <h3 style={examTitle}>{r.exam_name}</h3>
              <p><strong>Pattern:</strong> {r.pattern}</p>
              <p><strong>Total Marks:</strong> {r.total_marks}</p>
              <p><strong>Your Score:</strong> {r.student_score}</p>
              <p>
                <strong>Result:</strong>{" "}
                <span style={{
                  color: r.status === "Pass" ? "var(--success)" : (r.status === "Pending" ? "var(--accent-primary)" : "var(--danger)")
                }}>
                  {r.status}
                </span>
              </p>
              <button
                style={viewBtn}
                onClick={() => navigate(`/results/${r.exam_id}`)}
              >
                View Details
              </button>
            </div>
          ))}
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
  marginBottom: "25px"
};

const grid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))",
  gap: "20px"
};

const card: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "20px",
  borderRadius: "12px",
  border: "1px solid var(--border-color)",
  boxShadow: "0 6px 18px rgba(0,0,0,0.2)"
};

const examTitle: React.CSSProperties = {
  fontSize: "18px",
  fontWeight: 600,
  marginBottom: "10px"
};

const viewBtn: React.CSSProperties = {
  marginTop: "12px",
  background: "var(--accent-primary)",
  color: "var(--bg-card)",
  border: "none",
  padding: "8px 16px",
  borderRadius: "6px",
  cursor: "pointer"
};