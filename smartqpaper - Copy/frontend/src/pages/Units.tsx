import { useEffect, useState } from "react";
import API from "../services/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

export default function Units() {
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState<any[]>([]);
  const [units, setUnits] = useState<any[]>([]);
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  // Redirect if not logged in
  useEffect(() => {
    if (!token) {
      navigate("/");
    }
  }, [token]);

  // Fetch Subjects
  const fetchSubjects = async () => {
    try {
      const res = await API.get("/subjects", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSubjects(res.data);

      // Auto select first subject
      if (res.data.length > 0 && !subjectId) {
        setSubjectId(res.data[0].id);
      }
    } catch (err) {
      console.error("Error fetching subjects", err);
    }
  };

  // Fetch Units
  const fetchUnits = async () => {
    try {
      const res = await API.get("/units", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUnits(res.data);
    } catch (err) {
      console.error("Error fetching units", err);
    }
  };

  // Create Unit
  const createUnit = async () => {
    if (!name.trim()) {
      toast.error("Unit name cannot be empty");
      return;
    }

    if (!subjectId) {
      toast.error("Please select a subject");
      return;
    }

    try {
      setLoading(true);

      await API.post(
        "/units",
        {
          name,
          subject_id: subjectId,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setName("");
      fetchUnits();
    } catch (err) {
      console.error("Error creating unit", err);
      toast.error("Failed to create unit");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
    fetchUnits();
  }, []);

  return (
    <div style={{ padding: "40px", maxWidth: "600px" }}>
      <h2>Manage Units</h2>

      <br />

      <select
        value={subjectId ?? ""}
        onChange={(e) => setSubjectId(Number(e.target.value))}
        style={{ padding: "6px", width: "100%" }}
      >
        <option value="">Select Subject</option>
        {subjects.map((sub) => (
          <option key={sub.id} value={sub.id}>
            {sub.name}
          </option>
        ))}
      </select>

      <br /><br />

      <input
        type="text"
        placeholder="Enter unit name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{ padding: "6px", width: "100%" }}
      />

      <br /><br />

      <button
        onClick={createUnit}
        disabled={loading}
        style={{
          padding: "8px 16px",
          background: "#111",
          color: "var(--text-primary)",
          borderRadius: "6px",
          cursor: "pointer"
        }}
      >
        {loading ? "Adding..." : "Add Unit"}
      </button>

      <hr style={{ margin: "30px 0" }} />

      <ul>
        {units.map((unit) => (
          <li key={unit.id} style={{ marginBottom: "8px" }}>
            {unit.name} (
            {subjects.find((s) => s.id === unit.subject_id)?.name || "Unknown"}
            )
          </li>
        ))}
      </ul>
    </div>
  );
}
