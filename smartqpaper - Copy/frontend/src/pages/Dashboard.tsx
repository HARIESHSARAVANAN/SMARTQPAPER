import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

export default function Dashboard() {

  const navigate = useNavigate();

  const [subjects, setSubjects] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [pending, setPending] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {

      const res = await API.get("/dashboard/overview");

      setSubjects(res.data.recent_subjects || []);
      setExams(res.data.recent_exams || []);
      setPending(res.data.pending_evaluations || []);

    } catch (err) {
      console.log("Dashboard load error");
    }
  };

  return (
    <div style={container}>

      {/* HERO SECTION */}

      <div style={hero}>

        <div>
          <h1 style={heroTitle}>Teacher Dashboard <span style={{ fontSize: "1.1em" }}>👋</span></h1>

          <p style={heroText}>
            Manage subjects, generate AI-powered exams, and evaluate answers efficiently.
          </p>
        </div>

        <div style={heroBadge}>
          SmartQPaper AI
        </div>

      </div>


      {/* ACTION CARDS */}
      <div style={sectionContainer}>
        <h2 style={sectionHeading}>Quick Actions</h2>
        <div style={actionGrid}>

          <ActionCard
            icon="📘"
            title="Create Subject"
            desc="Add new academic subject"
            onClick={() => navigate("/subjects/new")}
          />

          <ActionCard
            icon="📂"
            title="Manage Subjects"
            desc="Edit units and topics"
            onClick={() => navigate("/subjects")}
          />

          <ActionCard
            icon="🧠"
            title="Generate Exam"
            desc="AI powered exam paper"
            onClick={() => navigate("/exams/new")}
          />

          <ActionCard
            icon="✅"
            title="Evaluation"
            desc="Evaluate student answers"
            onClick={() => navigate("/evaluation")}
          />

        </div>
      </div>


      {/* DATA PANELS */}

      <div style={panelGrid}>

        <Panel title="📚 Recent Subjects">

          {subjects.length === 0 && <Empty text="No subjects created yet" />}

          <div style={listContainer}>
            {subjects.map((s) => (
              <ListItem key={s.id} text={s.name} />
            ))}
          </div>

        </Panel>


        <Panel title="📝 Recent Exams">

          {exams.length === 0 && <Empty text="No exams generated yet" />}

          <div style={listContainer}>
            {exams.map((e) => (
              <ListItem key={e.id} text={e.title || `Exam ${e.id}`} />
            ))}
          </div>

        </Panel>

      </div>


      {/* PENDING EVALUATIONS */}

      <div style={sectionContainer}>
        <Panel title="🧠 Pending Evaluations">

          {pending.length === 0 && <Empty text="No pending evaluations" />}

          <div style={listContainer}>
            {pending.map((p, i) => (
              <ListItem key={i} text={`Exam ${p.exam_id} awaiting evaluation`} alert />
            ))}
          </div>

        </Panel>
      </div>

    </div>
  );
}



/* ================= COMPONENTS ================= */

function ActionCard({ icon, title, desc, onClick }: any) {

  return (
    <div
      style={actionCard}
      onClick={onClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-6px)";
        e.currentTarget.style.boxShadow = "0 20px 40px rgba(0,0,0,0.5)";
        e.currentTarget.style.borderColor = "rgba(212, 175, 55, 0.4)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 10px 25px rgba(0,0,0,0.3)";
        e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.08)";
      }}
    >

      <div style={actionIcon}>{icon}</div>

      <h3 style={actionTitle}>{title}</h3>

      <p style={actionDesc}>{desc}</p>

    </div>
  );
}



function Panel({ title, children }: any) {

  return (
    <div style={panel}>

      <h2 style={panelTitle}>{title}</h2>

      {children}

    </div>
  );
}



function ListItem({ text, alert }: any) {

  return (
    <div
      style={listItem}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "rgba(255, 255, 255, 0.03)";
        e.currentTarget.style.paddingLeft = "24px";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
        e.currentTarget.style.paddingLeft = "16px";
      }}
    >
      <span style={{ color: alert ? "var(--accent-primary)" : "var(--text-primary)", fontWeight: 500 }}>{text}</span>
      <span style={listItemArrow}>→</span>
    </div>
  );
}



function Empty({ text }: any) {

  return (
    <div style={empty}>
      {text}
    </div>
  );
}



/* ================= STYLES ================= */

const container: React.CSSProperties = {
  maxWidth: "1200px",
  margin: "0 auto",
  padding: "16px"
};

const sectionContainer: React.CSSProperties = {
  marginTop: "48px",
};

const sectionHeading: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 600,
  color: "var(--text-primary)",
  marginBottom: "24px",
  letterSpacing: "-0.01em",
};

const hero: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "48px",
  borderRadius: "24px",
  background: "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-dark) 100%)",
  color: "var(--bg-primary)",
  marginBottom: "40px",
  boxShadow: "0 20px 40px rgba(180, 83, 9, 0.25)",
  position: "relative",
  overflow: "hidden"
};

const heroTitle: React.CSSProperties = {
  fontSize: "36px",
  fontWeight: 800,
  margin: 0,
  letterSpacing: "-0.03em"
};

const heroText: React.CSSProperties = {
  marginTop: "12px",
  fontSize: "16px",
  fontWeight: 500,
  opacity: 0.95,
  maxWidth: "500px",
  lineHeight: "1.6"
};

const heroBadge: React.CSSProperties = {
  background: "rgba(15, 23, 42, 0.15)",
  padding: "12px 24px",
  borderRadius: "100px",
  fontWeight: 700,
  fontSize: "14px",
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  border: "1px solid rgba(15, 23, 42, 0.1)"
};

/* ACTIONS */

const actionGrid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
  gap: "24px"
};

const actionCard: React.CSSProperties = {
  background: "linear-gradient(180deg, var(--bg-card) 0%, rgba(31,41,55,0.8) 100%)",
  padding: "32px",
  borderRadius: "20px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  cursor: "pointer",
  textAlign: "center",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  boxShadow: "0 10px 25px rgba(0,0,0,0.3)"
};

const actionIcon: React.CSSProperties = {
  fontSize: "40px",
  marginBottom: "20px",
  display: "inline-block",
  padding: "16px",
  background: "rgba(15, 23, 42, 0.5)",
  borderRadius: "50%",
  boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5)"
};

const actionTitle: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 700,
  color: "var(--text-primary)",
  margin: "0 0 10px 0",
  letterSpacing: "-0.01em"
};

const actionDesc: React.CSSProperties = {
  fontSize: "15px",
  color: "var(--text-secondary)",
  margin: 0,
  lineHeight: "1.6"
};

/* PANELS */

const panelGrid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 350px), 1fr))",
  gap: "24px",
  marginTop: "48px",
  alignItems: "start"
};

const panel: React.CSSProperties = {
  background: "var(--bg-card)",
  padding: "32px",
  borderRadius: "20px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
  display: "flex",
  flexDirection: "column",
  position: "relative"
};

const panelTitle: React.CSSProperties = {
  fontSize: "20px",
  fontWeight: 700,
  color: "var(--text-primary)",
  marginBottom: "24px",
  letterSpacing: "-0.01em",
  display: "flex",
  alignItems: "center",
  borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
  paddingBottom: "16px"
};

/* LIST ITEMS */

const listContainer: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "8px"
};

const listItem: React.CSSProperties = {
  padding: "16px",
  borderRadius: "12px",
  border: "1px solid rgba(255, 255, 255, 0.03)",
  background: "transparent",
  fontSize: "15px",
  cursor: "pointer",
  transition: "all 0.2s ease",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
};

const listItemArrow: React.CSSProperties = {
  color: "var(--text-secondary)",
  fontSize: "16px",
  opacity: 0.7
};

const empty: React.CSSProperties = {
  color: "var(--text-secondary)",
  fontSize: "15px",
  padding: "24px 0",
  textAlign: "center",
  background: "rgba(0,0,0,0.1)",
  borderRadius: "12px",
  border: "1px dashed rgba(255,255,255,0.1)"
};