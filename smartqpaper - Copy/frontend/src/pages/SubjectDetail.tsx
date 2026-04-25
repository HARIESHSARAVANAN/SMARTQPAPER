import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";

interface Topic {
  id: number;
  name: string;
  question_count: number;
}

interface Unit {
  id: number;
  name: string;
  topics: Topic[];
}

interface SubjectHierarchy {
  id: number;
  name: string;
  created_at: string;
  units: Unit[];
}

export default function SubjectDetail() {

  const { id } = useParams();
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const [subject, setSubject] = useState<SubjectHierarchy | null>(null);
  const [expandedUnit, setExpandedUnit] = useState<number | null>(null);

  const fetchHierarchy = async () => {

    try {

      // ✅ FIXED API ROUTE
      const response = await API.get(`/subjects/${id}/hierarchy`);

      setSubject(response.data);

    } catch (error) {

      console.error("Failed to load subject hierarchy", error);

    }

  };

  useEffect(() => {

    if (id) fetchHierarchy();

  }, [id]);

  if (!subject) {

    return <div>Loading...</div>;

  }

  const totalUnits = subject.units.length;

  const totalTopics = subject.units.reduce(
    (acc, unit) => acc + unit.topics.length,
    0
  );

  const totalQuestions = subject.units.reduce(
    (acc, unit) =>
      acc +
      unit.topics.reduce(
        (tAcc, topic) => tAcc + topic.question_count,
        0
      ),
    0
  );

  return (

    <div>

      {/* ================= HEADER ================= */}

      <div style={{ marginBottom: "35px" }}>

        <h2 style={title}>{subject.name}</h2>

        <p style={subtitle}>
          {role === "student"
            ? "Browse units, topics and questions."
            : "Manage units, topics and questions."}
        </p>

        <p style={subtitle}>
          Created: {new Date(subject.created_at).toLocaleString()}
        </p>

      </div>

      {/* ================= SUMMARY CARDS ================= */}

      <div style={statsGrid}>

        <StatCard label="Total Units" value={totalUnits} />
        <StatCard label="Total Topics" value={totalTopics} />
        <StatCard label="Total Questions" value={totalQuestions} />

      </div>

      {/* ================= UNITS ================= */}

      <div style={{ marginTop: "40px" }}>

        {subject.units.length > 0 ? (

          subject.units.map((unit) => (

            <div key={unit.id} style={accordionCard}>

              <div
                style={accordionHeader}
                onClick={() =>
                  setExpandedUnit(
                    expandedUnit === unit.id ? null : unit.id
                  )
                }
              >

                <div>

                  <div style={{ fontWeight: 600 }}>
                    {unit.name}
                  </div>

                  <div style={mutedText}>
                    {unit.topics.length} Topics
                  </div>

                </div>

                <span style={{ fontSize: "14px" }}>
                  {expandedUnit === unit.id ? "▲" : "▼"}
                </span>

              </div>

              {expandedUnit === unit.id && (

                <div style={accordionContent}>

                  {unit.topics.length > 0 ? (

                    unit.topics.map((topic) => (

                      <div key={topic.id} style={topicRow}>

                        <div>

                          <div style={{ fontWeight: 500 }}>
                            {topic.name}
                          </div>

                          <div style={mutedText}>
                            {topic.question_count} Questions
                          </div>

                        </div>

                        <button
                          style={primaryButton}
                          onClick={() =>
                            navigate(
                              `/question-bank/topic/${topic.id}`
                            )
                          }
                        >
                          View Question Bank
                        </button>

                      </div>

                    ))

                  ) : (

                    <p style={mutedText}>
                      No topics in this unit.
                    </p>

                  )}

                </div>

              )}

            </div>

          ))

        ) : (

          <div style={emptyCard}>
            No units added yet.
          </div>

        )}

      </div>

      {/* ================= BACK BUTTON ================= */}

      <button
        onClick={() => navigate("/subjects")}
        style={{ ...secondaryButton, marginTop: "40px" }}
      >
        Back to Subjects
      </button>

    </div>

  );

}


/* ================= COMPONENT ================= */

function StatCard({ label, value }: { label: string; value: number }) {

  return (

    <div style={statCard}>

      <div style={statValue}>{value}</div>

      <div style={mutedText}>{label}</div>

    </div>

  );

}


/* ================= STYLES ================= */

const title = {
  fontSize: "28px",
  fontWeight: 700,
  color: "var(--text-primary)",
};

const subtitle = {
  color: "var(--text-secondary)",
  fontSize: "14px",
};

const statsGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "20px",
};

const statCard = {
  background: "var(--bg-card)",
  padding: "25px",
  borderRadius: "16px",
  border: "1px solid var(--border-color)",
  boxShadow: "0 8px 20px rgba(0,0,0,0.05)",
  textAlign: "center" as const,
};

const statValue = {
  fontSize: "24px",
  fontWeight: 700,
  color: "var(--accent-primary)",
  marginBottom: "5px",
};

const accordionCard = {
  background: "var(--bg-card)",
  borderRadius: "16px",
  border: "1px solid var(--border-color)",
  boxShadow: "0 8px 20px rgba(0,0,0,0.05)",
  marginBottom: "20px",
  overflow: "hidden" as const,
};

const accordionHeader = {
  padding: "20px",
  display: "flex",
  justifyContent: "space-between",
  cursor: "pointer",
};

const accordionContent = {
  padding: "20px",
  borderTop: "1px solid var(--border-color)",
};

const topicRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "12px 0",
  borderBottom: "1px solid var(--border-color)",
};

const primaryButton = {
  background: "var(--accent-primary)",
  border: "none",
  padding: "8px 16px",
  borderRadius: "8px",
  color: "var(--bg-card)",
  cursor: "pointer",
  fontWeight: 500,
};

const secondaryButton = {
  background: "#3b82f6",
  border: "none",
  padding: "10px 20px",
  borderRadius: "10px",
  color: "var(--text-primary)",
  cursor: "pointer",
  fontWeight: 500,
};

const mutedText = {
  fontSize: "13px",
  color: "var(--text-secondary)",
};

const emptyCard = {
  background: "var(--bg-card)",
  padding: "30px",
  borderRadius: "16px",
  border: "1px solid var(--border-color)",
  textAlign: "center" as const,
  color: "var(--text-secondary)",
};