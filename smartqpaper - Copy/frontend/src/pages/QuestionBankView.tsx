import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Question {
  id: number;
  question_text: string;
  marks: number;
  difficulty: string;
}

export default function QuestionBankView() {

  const { topicId } = useParams<{ topicId: string }>();
  const role = localStorage.getItem("role");

  const [questions, setQuestions] = useState<Question[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [questionText, setQuestionText] = useState("");
  const [marks, setMarks] = useState("");
  const [difficulty, setDifficulty] = useState("Easy");

  const fetchQuestions = async () => {

    if (!topicId) return;

    try {

      const response = await API.get(`/topics/${topicId}/questions`);
      setQuestions(response.data);

    } catch (error) {

      console.error("Failed to load questions", error);

    }

  };

  useEffect(() => {
    fetchQuestions();
  }, [topicId]);

  const addQuestion = async () => {

    if (!topicId) return;

    if (!questionText.trim() || !marks) {
      toast.error("Question text and marks are required");
      return;
    }

    try {

      await API.post(`/topics/${topicId}/questions`, {
        question_text: questionText.trim(),
        marks: Number(marks),
        difficulty: difficulty,
      });

      setQuestionText("");
      setMarks("");
      setDifficulty("Easy");
      setShowForm(false);

      fetchQuestions();

    } catch (error) {

      console.error("Failed to add question", error);

    }

  };

  const deleteQuestion = async (id: number) => {

    if (!window.confirm("Delete this question?")) return;

    try {

      await API.delete(`/questions/${id}`);
      setQuestions((prev) => prev.filter((q) => q.id !== id));

    } catch (error) {

      console.error("Failed to delete question", error);

    }

  };

  return (

    <div style={container}>

      <div style={header}>

        <h2 style={title}>Question Bank</h2>

        {/* Hide Add button for students */}

        {role === "teacher" && (
          <button
            style={primaryButton}
            onClick={() => setShowForm(!showForm)}
          >
            ➕ Add Question
          </button>
        )}

      </div>

      {/* ADD FORM (Teacher only) */}

      {showForm && role === "teacher" && (

        <div style={formCard}>

          <textarea
            placeholder="Enter question text..."
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            style={textarea}
          />

          <div style={{ display: "flex", gap: "15px" }}>

            <input
              type="number"
              placeholder="Marks"
              value={marks}
              onChange={(e) => setMarks(e.target.value)}
              style={input}
            />

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              style={input}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

          </div>

          <button style={primaryButton} onClick={addQuestion}>
            Save Question
          </button>

        </div>

      )}

      {/* QUESTION LIST */}

      {questions.length > 0 ? (

        questions.map((q) => (

          <div key={q.id} style={card}>

            <div style={questionTextStyle}>
              {q.question_text}
            </div>

            <div style={metaRow}>

              <span style={badge(q.difficulty)}>
                {q.difficulty}
              </span>

              <span style={marksStyle}>
                {q.marks} Marks
              </span>

            </div>

            {/* Delete hidden for students */}

            {role === "teacher" && (
              <button
                style={dangerButton}
                onClick={() => deleteQuestion(q.id)}
              >
                Delete
              </button>
            )}

          </div>

        ))

      ) : (

        <div style={emptyCard}>
          No questions available in this topic.
        </div>

      )}

    </div>

  );

}

/* ================= STYLES ================= */

const container: React.CSSProperties = {
  maxWidth: "900px",
  margin: "0 auto",
};

const header: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "25px",
};

const title: React.CSSProperties = {
  fontSize: "26px",
  fontWeight: 700,
  color: "var(--text-primary)",
};

const primaryButton: React.CSSProperties = {
  background: "var(--accent-primary)",
  border: "none",
  padding: "10px 18px",
  borderRadius: "10px",
  color: "var(--bg-card)",
  cursor: "pointer",
  fontWeight: 500,
};

const formCard: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "25px",
  borderRadius: "16px",
  border: "1px solid var(--border-color)",
  boxShadow: "0 8px 20px rgba(0,0,0,0.05)",
  marginBottom: "25px",
  display: "flex",
  flexDirection: "column",
  gap: "15px",
};

const textarea: React.CSSProperties = {
  padding: "12px",
  borderRadius: "8px",
  border: "1px solid var(--border-hover)",
  background: "var(--bg-card)",
  color: "var(--text-primary)",
  minHeight: "90px",
};

const input: React.CSSProperties = {
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid var(--border-hover)",
  background: "var(--bg-card)",
  color: "var(--text-primary)",
  flex: 1,
};

const card: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "20px",
  borderRadius: "16px",
  marginBottom: "20px",
  border: "1px solid var(--border-color)",
  boxShadow: "0 8px 20px rgba(0,0,0,0.05)",
};

const questionTextStyle: React.CSSProperties = {
  marginBottom: "15px",
  fontSize: "15px",
  color: "var(--text-primary)",
};

const metaRow: React.CSSProperties = {
  display: "flex",
  gap: "10px",
  alignItems: "center",
  marginBottom: "10px",
};

const marksStyle: React.CSSProperties = {
  fontSize: "13px",
  color: "var(--text-secondary)",
};

const badge = (difficulty: string): React.CSSProperties => ({
  padding: "4px 10px",
  borderRadius: "20px",
  fontSize: "12px",
  fontWeight: 500,
  background:
    difficulty === "Easy"
      ? "#dcfce7"
      : difficulty === "Medium"
      ? "#fef9c3"
      : "#fee2e2",
  color:
    difficulty === "Easy"
      ? "#166534"
      : difficulty === "Medium"
      ? "#92400e"
      : "#991b1b",
});

const dangerButton: React.CSSProperties = {
  marginTop: "10px",
  background: "var(--danger)",
  border: "none",
  padding: "8px 14px",
  borderRadius: "8px",
  color: "var(--text-primary)",
  cursor: "pointer",
};

const emptyCard: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "30px",
  borderRadius: "16px",
  border: "1px solid var(--border-color)",
  textAlign: "center",
  color: "var(--text-secondary)",
};