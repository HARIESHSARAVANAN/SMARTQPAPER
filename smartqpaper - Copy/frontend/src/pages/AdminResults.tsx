import React, { useEffect, useState } from "react";
import API from "../services/api";

interface GlobalResult {
    id: string; // composite key (exam_id + _ + sub_id)
    student_name: string;
    exam_name: string;
    marks: string; // "Current / Total"
    status: string;
}

export default function AdminResults() {
    const [results, setResults] = useState<GlobalResult[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchGlobalResults = async () => {
        try {
            // 1. Fetch completed exams mapped to evaluations
            const examsRes = await API.get("/evaluation/exams");
            const exams = examsRes.data;

            // 2. Fetch all submissions concurrently across all available exams
            const allSubmissionsPromises = exams.map(async (exam: any) => {
                const subRes = await API.get(`/evaluation/exams/${exam.exam_id}/submissions`);
                return subRes.data.map((sub: any) => ({
                    id: `${exam.exam_id}_${sub.submission_id}`,
                    student_name: sub.student_name,
                    exam_name: exam.exam_name,
                    marks: sub.status === "evaluated"
                        ? `${sub.current_mark} / ${sub.total_mark}`
                        : `Pending`,
                    status: sub.status
                }));
            });

            const bundled = await Promise.all(allSubmissionsPromises);
            const flatten = bundled.flat();

            setResults(flatten);
        } catch {
            console.error("Failed to load global results array");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGlobalResults();
    }, []);

    return (
        <div style={container}>
            <h1 style={title}>Global Results Database</h1>
            <p style={subtitle}>Global matrix of all student paper submissions and grading states.</p>

            {loading ? (
                <div style={{ color: "var(--text-secondary)", marginTop: "40px" }}>Fetching global data vectors...</div>
            ) : (
                <div style={card}>
                    {results.length === 0 ? (
                        <div style={{ padding: "40px", color: "var(--text-secondary)", textAlign: "center" }}>
                            No exam submissions have hit the routing pipelines yet.
                        </div>
                    ) : (
                        <table style={table}>
                            <thead>
                                <tr>
                                    <th style={th}>Student Name</th>
                                    <th style={th}>Examination Protocol</th>
                                    <th style={th}>Grading Marks</th>
                                    <th style={th}>State</th>
                                </tr>
                            </thead>
                            <tbody>
                                {results.map((r, i) => (
                                    <tr key={i} style={tr}>
                                        <td style={{ ...td, fontWeight: 600, color: "var(--text-primary)" }}>{r.student_name}</td>
                                        <td style={{ ...td, color: "var(--text-muted)" }}>{r.exam_name}</td>
                                        <td style={{ ...td, fontWeight: 700, color: r.marks === "Pending" ? "var(--accent-primary)" : "var(--success)" }}>
                                            {r.marks}
                                        </td>
                                        <td style={td}>
                                            <span
                                                style={{
                                                    padding: "4px 10px",
                                                    borderRadius: "6px",
                                                    fontSize: "12px",
                                                    fontWeight: 700,
                                                    textTransform: "uppercase",
                                                    letterSpacing: "0.5px",
                                                    background:
                                                        r.status === "evaluated"
                                                            ? "rgba(52, 211, 153, 0.1)"
                                                            : "rgba(251, 191, 36, 0.1)",
                                                    color:
                                                        r.status === "evaluated"
                                                            ? "var(--success)"
                                                            : "var(--accent-primary)",
                                                    border:
                                                        r.status === "evaluated"
                                                            ? "1px solid rgba(52, 211, 153, 0.2)"
                                                            : "1px solid rgba(251, 191, 36, 0.2)"
                                                }}
                                            >
                                                {r.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
}

const container: React.CSSProperties = {
    maxWidth: "1000px",
    margin: "0 auto",
    fontFamily: "'Inter', sans-serif"
};

const title: React.CSSProperties = {
    fontSize: "32px",
    fontWeight: 800,
    color: "var(--text-primary)",
    marginBottom: "8px",
    letterSpacing: "-0.5px"
};

const subtitle: React.CSSProperties = {
    fontSize: "16px",
    color: "var(--text-secondary)",
    marginBottom: "35px",
    lineHeight: "1.5"
};

const card: React.CSSProperties = {
    background: "var(--bg-card)",
    borderRadius: "16px",
    border: "1px solid var(--border-color)",
    padding: "5px",
    boxShadow: "0 6px 15px rgba(0,0,0,0.1)",
    overflow: "hidden"
};

const table: React.CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left"
};

const th: React.CSSProperties = {
    padding: "16px 20px",
    background: "var(--bg-translucent)",
    color: "var(--text-secondary)",
    fontWeight: 600,
    fontSize: "13px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    borderBottom: "1px solid var(--border-color)"
};

const tr: React.CSSProperties = {
    transition: "background 0.2s ease",
    cursor: "default",
    borderBottom: "1px solid var(--border-color)"
};

const td: React.CSSProperties = {
    padding: "16px 20px",
    fontSize: "15px"
};
