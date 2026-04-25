import { useEffect, useState } from "react";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Subject {
  id: number;
  name: string;
}

interface GeneratedExamResponse {
  message: string;
  exam_id: number;
  total_marks: number;
  status: string;
}

export default function GeneratePaper() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<number | "">("");
  const [examType, setExamType] = useState<string>("CAT1");

  const [duration, setDuration] = useState<number>(90);
  const [isProtected, setIsProtected] = useState<boolean>(false);
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");

  const [generatedExam, setGeneratedExam] =
    useState<GeneratedExamResponse | null>(null);

  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    const res = await API.get("/subjects", config);
    setSubjects(res.data);
  };

  // ================================
  // GENERATE DRAFT EXAM
  // ================================
  const generateExam = async () => {
    if (!selectedSubject) {
      toast.error("Select subject");
      return;
    }

    try {
      setLoading(true);

      const res = await API.post(
        "/generate-paper",
        {
          subject_id: selectedSubject,
          exam_type: examType,
          duration: duration,
          is_protected: isProtected,
          start_time: startTime || null,
          end_time: endTime || null,
        },
        config
      );

      setGeneratedExam(res.data);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  // ================================
  // PUBLISH EXAM
  // ================================
  const publishExam = async () => {
    if (!generatedExam) return;

    try {
      await API.put(
        `/publish-exam/${generatedExam.exam_id}`,
        {},
        config
      );

      toast.success("Exam Published Successfully ✅");

      setGeneratedExam({
        ...generatedExam,
        status: "published",
      });
    } catch (error: any) {
      toast.error(error.response?.data?.detail || "Publish failed");
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: "25px" }}>
        Create & Generate University Exam
      </h2>

      {/* SUBJECT + EXAM TYPE */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(Number(e.target.value))}
          style={inputStyle}
        >
          <option value="">Select Subject</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          value={examType}
          onChange={(e) => setExamType(e.target.value)}
          style={inputStyle}
        >
          <option value="CAT1">CAT 1</option>
          <option value="CAT2">CAT 2</option>
          <option value="SEM">SEM Exam</option>
        </select>
      </div>

      {/* EXAM CONFIGURATION */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
        <input
          type="number"
          placeholder="Duration (minutes)"
          value={duration}
          onChange={(e) => setDuration(Number(e.target.value))}
          style={inputStyle}
        />

        <input
          type="datetime-local"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          style={inputStyle}
        />

        <input
          type="datetime-local"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          style={inputStyle}
        />
      </div>

      {/* PROTECTED CHECKBOX */}
      <div style={{ marginBottom: "15px" }}>
        <label style={{ color: "var(--text-primary)" }}>
          <input
            type="checkbox"
            checked={isProtected}
            onChange={(e) => setIsProtected(e.target.checked)}
            style={{ marginRight: "8px" }}
          />
          Protected Exam
        </label>
      </div>

      <button onClick={generateExam} style={buttonStyle}>
        {loading ? "Generating..." : "Generate Draft Exam"}
      </button>

      {/* RESULT DISPLAY */}
      {generatedExam && (
        <div style={resultCardStyle}>
          <h3>Exam Created Successfully 🎉</h3>

          <p>
            <strong>Exam ID:</strong> {generatedExam.exam_id}
          </p>

          <p>
            <strong>Total Marks:</strong> {generatedExam.total_marks}
          </p>

          <p>
            <strong>Status:</strong>{" "}
            <span
              style={{
                color:
                  generatedExam.status === "draft"
                    ? "orange"
                    : "lightgreen",
              }}
            >
              {generatedExam.status.toUpperCase()}
            </span>
          </p>

          {generatedExam.status === "draft" && (
            <button
              onClick={publishExam}
              style={{ ...buttonStyle, marginTop: "10px" }}
            >
              Publish Exam
            </button>
          )}
        </div>
      )}
    </div>
  );
}

const inputStyle = {
  padding: "8px",
  borderRadius: "6px",
  border: "1px solid #333",
  background: "#111",
  color: "var(--bg-card)",
};

const buttonStyle = {
  padding: "8px 16px",
  background: "linear-gradient(90deg, var(--accent-secondary), var(--accent-primary))",
  border: "none",
  color: "var(--bg-card)",
  borderRadius: "6px",
  cursor: "pointer",
};

const resultCardStyle = {
  marginTop: "30px",
  background: "#1a1a1a",
  padding: "20px",
  borderRadius: "10px",
};