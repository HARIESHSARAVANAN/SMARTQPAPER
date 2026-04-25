import { useEffect, useState } from "react";
import API from "../services/api";

interface Exam {
    id: number;
    exam_name: string;
    template_type: string;
    subject_id: number;
    duration: number;
    start_time: string;
    end_time: string;
    created_at: string;
    status: string;
    total_marks: number;
}

interface ExamOverviewResponse {
    upcoming: Exam[];
    live: Exam[];
    completed: Exam[];
}

export default function AdminExams() {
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
            console.error("Failed to fetch exams", error);
        }
    };

    useEffect(() => {
        fetchExams();
    }, []);

    const allExams = [...data.upcoming, ...data.live, ...data.completed];

    return (
        <div style={containerStyle}>
            <style>{`
        .card-hover {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .card-hover:hover {
          transform: translateY(-6px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.5) !important;
          border-color: rgba(212, 175, 55, 0.4) !important;
        }
      `}</style>

            <div style={headerRow}>
                <div>
                    <h1 style={pageTitle}>Exam Registry</h1>
                    <p style={subtitle}>Global repository of all created examination deployments.</p>
                </div>
            </div>

            {allExams.length === 0 ? (
                <p style={emptyText}>No exams currently registered in the grid.</p>
            ) : (
                <div style={grid}>
                    {allExams.map((exam) => (
                        <div key={exam.id} className="card-hover" style={card}>
                            <div style={cardHeader}>
                                <h3 style={examTitle}>{exam.exam_name}</h3>
                                <span style={getStatusBadge(exam.status)}>
                                    {exam.status}
                                </span>
                            </div>

                            <div style={metaInfo}>
                                <div style={metaRow}>
                                    <strong style={metaKey}>Template</strong>
                                    <span style={metaValBadge}>{exam.template_type}</span>
                                </div>
                                <div style={metaRow}>
                                    <strong style={metaKey}>Duration</strong>
                                    <span style={metaVal}>{exam.duration} min</span>
                                </div>
                                <div style={metaRow}>
                                    <strong style={metaKey}>Total Marks</strong>
                                    <span style={metaVal}>{exam.total_marks}</span>
                                </div>
                                <div style={{ ...metaRow, marginTop: "12px" }}>
                                    <strong style={metaKey}>Start Window</strong>
                                    <span style={metaDate}>{new Date(exam.start_time).toLocaleString()}</span>
                                </div>
                                <div style={metaRow}>
                                    <strong style={metaKey}>End Window</strong>
                                    <span style={metaDate}>{new Date(exam.end_time).toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const containerStyle: React.CSSProperties = {
    padding: "24px 16px",
    maxWidth: "1200px",
    margin: "0 auto",
    minHeight: "100vh",
    fontFamily: "'Inter', sans-serif"
};

const headerRow: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "48px",
};

const pageTitle: React.CSSProperties = {
    fontSize: "32px",
    fontWeight: 800,
    color: "var(--text-primary)",
    margin: "0 0 8px 0",
    letterSpacing: "-0.01em",
};

const subtitle: React.CSSProperties = {
    color: "var(--text-secondary)",
    fontSize: "16px",
    margin: 0
};

const grid: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))",
    gap: "24px",
};

const card: React.CSSProperties = {
    background: "var(--bg-card)",
    padding: "32px",
    borderRadius: "20px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
};

const cardHeader: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "24px",
};

const examTitle: React.CSSProperties = {
    fontSize: "20px",
    fontWeight: 700,
    color: "var(--text-primary)",
    margin: 0,
    lineHeight: "1.3"
};

const metaInfo: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
};

const metaRow: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
};

const metaKey: React.CSSProperties = {
    fontSize: "13px",
    color: "var(--text-secondary)",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.05em"
};

const metaVal: React.CSSProperties = {
    fontSize: "14px",
    color: "var(--text-muted)",
    fontWeight: 500
};

const metaDate: React.CSSProperties = {
    fontSize: "13px",
    color: "var(--text-tertiary)",
};

const metaValBadge: React.CSSProperties = {
    fontSize: "12px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    padding: "4px 8px",
    borderRadius: "6px",
    color: "var(--text-muted)",
    fontWeight: 600
};

const emptyText: React.CSSProperties = {
    background: "rgba(0,0,0,0.1)",
    border: "1px dashed rgba(255, 255, 255, 0.1)",
    padding: "48px",
    textAlign: "center",
    borderRadius: "16px",
    color: "var(--text-secondary)",
    fontSize: "15px",
};

const getStatusBadge = (status: string): React.CSSProperties => {
    const base: React.CSSProperties = {
        padding: "6px 14px",
        borderRadius: "8px",
        fontSize: "12px",
        fontWeight: 600,
        border: "1px solid transparent"
    };

    if (status === "Upcoming") {
        return {
            ...base,
            background: "rgba(167, 139, 250, 0.1)",
            color: "#a78bfa",
            borderColor: "rgba(167, 139, 250, 0.2)"
        };
    }
    if (status === "Live") {
        return {
            ...base,
            background: "rgba(251, 191, 36, 0.1)",
            color: "var(--accent-primary)",
            borderColor: "rgba(251, 191, 36, 0.2)"
        };
    }
    return {
        ...base,
        background: "rgba(148, 163, 184, 0.1)",
        color: "var(--text-secondary)",
        borderColor: "rgba(148, 163, 184, 0.2)"
    };
};
