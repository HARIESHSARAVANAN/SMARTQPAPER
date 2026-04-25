import { useEffect, useState } from "react";
import API from "../services/api";

interface Subject {
    id: number;
    name: string;
    created_at: string;
    created_by_name?: string;
}

export default function AdminSubjects() {
    const [subjects, setSubjects] = useState<Subject[]>([]);

    const fetchSubjects = async () => {
        try {
            const response = await API.get("/subjects");
            setSubjects(response.data);
        } catch (error) {
            console.error("Failed to fetch subjects", error);
        }
    };

    useEffect(() => {
        fetchSubjects();
    }, []);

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
            {/* ===== HEADER ===== */}

            <div style={headerStyle}>
                <div>
                    <h2 style={titleStyle}>Subject Directory</h2>
                    <p style={subtitleStyle}>
                        Global registry of all academic subjects. View-only access for administration.
                    </p>
                </div>
            </div>

            {/* ===== GRID ===== */}

            {subjects.length > 0 ? (
                <div style={gridStyle}>
                    {subjects.map((sub) => (
                        <div key={sub.id} className="card-hover" style={cardStyle}>
                            {/* Top Accent */}
                            <div style={accentStrip} />

                            {/* Content */}
                            <div style={contentWrapper}>
                                <div>
                                    <h3 style={subjectName}>{sub.name}</h3>

                                    <div style={badgeStyle}>
                                        Academic Subject
                                    </div>

                                    <p style={createdText}>
                                        Created {sub.created_by_name ? `by ${sub.created_by_name} ` : ""}on{" "}
                                        {new Date(sub.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div style={emptyCard}>
                    <h3 style={{ color: "var(--text-primary)", fontSize: "20px", marginBottom: "8px" }}>No subjects yet</h3>
                    <p style={{ color: "var(--text-secondary)", fontSize: "15px" }}>
                        The database currently holds no subjects.
                    </p>
                </div>
            )}
        </div>
    );
}

/* ================= STYLES ================= */

const containerStyle: React.CSSProperties = {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "24px 16px",
    fontFamily: "'Inter', sans-serif"
};

const headerStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "48px",
};

const titleStyle: React.CSSProperties = {
    fontSize: "32px",
    fontWeight: 800,
    color: "var(--text-primary)",
    margin: "0 0 8px 0",
    letterSpacing: "-0.01em",
};

const subtitleStyle: React.CSSProperties = {
    color: "var(--text-secondary)",
    fontSize: "16px",
    margin: 0,
};

const gridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
    gap: "24px",
};

const cardStyle: React.CSSProperties = {
    background: "var(--bg-card)",
    borderRadius: "20px",
    overflow: "hidden",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
    display: "flex",
    flexDirection: "column",
};

const accentStrip: React.CSSProperties = {
    height: "6px",
    background: "linear-gradient(90deg, var(--accent-secondary) 0%, var(--accent-primary) 100%)",
    boxShadow: "0 0 10px rgba(251, 191, 36, 0.4)",
};

const contentWrapper: React.CSSProperties = {
    padding: "32px",
    display: "flex",
    flexDirection: "column",
    gap: "32px",
    flex: 1,
    justifyContent: "space-between",
};

const subjectName: React.CSSProperties = {
    fontSize: "24px",
    fontWeight: 700,
    color: "var(--text-primary)",
    marginBottom: "16px",
    letterSpacing: "-0.01em",
    textTransform: "uppercase",
};

const badgeStyle: React.CSSProperties = {
    display: "inline-block",
    padding: "6px 14px",
    fontSize: "13px",
    borderRadius: "8px",
    background: "rgba(251, 191, 36, 0.1)",
    color: "var(--accent-primary)",
    marginBottom: "16px",
    fontWeight: 600,
    border: "1px solid rgba(251, 191, 36, 0.2)",
};

const createdText: React.CSSProperties = {
    fontSize: "14px",
    color: "var(--text-tertiary)",
    margin: 0,
};

const emptyCard: React.CSSProperties = {
    background: "var(--bg-card)",
    padding: "64px 32px",
    borderRadius: "20px",
    textAlign: "center",
    border: "1px dashed rgba(255, 255, 255, 0.1)",
    boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
};
