import { useEffect, useState } from "react";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Topic {
  id: number;
  name: string;
  unit_id: number;
}

interface Unit {
  id: number;
  name: string;
}

export default function Topics() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [newTopic, setNewTopic] = useState("");
  const [selectedUnit, setSelectedUnit] = useState<number | "">("");
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const fetchUnits = async () => {
    const res = await API.get("/units", config);
    setUnits(res.data);
  };

  const fetchTopics = async () => {
    const res = await API.get("/topics", config);
    setTopics(res.data);
  };

  useEffect(() => {
    fetchUnits();
    fetchTopics();
  }, []);

  const createTopic = async () => {
    if (!newTopic || !selectedUnit) {
      toast.error("Fill all fields");
      return;
    }

    try {
      setLoading(true);

      await API.post(
        "/topics",
        {
          name: newTopic,
          unit_id: selectedUnit,
        },
        config
      );

      setNewTopic("");
      setSelectedUnit("");
      fetchTopics();
    } catch {
      toast.error("Only teachers can create topics");
    } finally {
      setLoading(false);
    }
  };

  const getUnitName = (unitId: number) => {
    const unit = units.find((u) => u.id === unitId);
    return unit ? unit.name : "Unknown";
  };

  return (
    <div>
      <h2 style={{ marginBottom: "25px" }}>Topics Management</h2>

      {/* Create Section */}
      <div
        style={{
          marginBottom: "30px",
          display: "flex",
          gap: "10px",
          alignItems: "center",
        }}
      >
        <select
          value={selectedUnit}
          onChange={(e) => setSelectedUnit(Number(e.target.value))}
          style={inputStyle}
        >
          <option value="">Select Unit</option>
          {units.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Enter topic name"
          value={newTopic}
          onChange={(e) => setNewTopic(e.target.value)}
          style={inputStyle}
        />

        <button
          onClick={createTopic}
          disabled={loading}
          style={buttonStyle}
        >
          {loading ? "Adding..." : "Add Topic"}
        </button>
      </div>

      {/* Topics Table */}
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          background: "#1a1a1a",
          borderRadius: "8px",
        }}
      >
        <thead>
          <tr>
            <th style={thStyle}>Topic</th>
            <th style={thStyle}>Unit</th>
          </tr>
        </thead>

        <tbody>
          {topics.map((topic) => (
            <tr key={topic.id}>
              <td style={tdStyle}>{topic.name}</td>
              <td style={tdStyle}>{getUnitName(topic.unit_id)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const inputStyle = {
  padding: "10px",
  borderRadius: "6px",
  border: "1px solid #333",
  background: "#111",
  color: "var(--bg-card)",
};

const buttonStyle = {
  padding: "10px 18px",
  background: "linear-gradient(90deg, var(--accent-secondary), var(--accent-primary))",
  border: "none",
  color: "var(--bg-card)",
  borderRadius: "6px",
  cursor: "pointer",
};

const thStyle = {
  padding: "12px",
  borderBottom: "1px solid #333",
  textAlign: "left" as const,
};

const tdStyle = {
  padding: "12px",
  borderBottom: "1px solid #222",
};
