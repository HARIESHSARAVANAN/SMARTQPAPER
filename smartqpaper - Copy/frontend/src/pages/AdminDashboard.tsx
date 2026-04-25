import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

export default function AdminDashboard() {
    const navigate = useNavigate();

    const [metrics, setMetrics] = useState({
        users: 0,
        subjects: 0,
        exams: 0,
        results: 0,
    });

    const [loading, setLoading] = useState(true);

    // Quick stats feed
    const [recentExams, setRecentExams] = useState<any[]>([]);
    const [recentSubjects, setRecentSubjects] = useState<any[]>([]);

    const fetchDashboardData = async () => {
        try {
            // 0. Users
            const userRes = await API.get("/users");
            const usersCount = userRes.data.length;

            // 1. Subjects
            const subRes = await API.get("/subjects");
            const subjectsCount = subRes.data.length;
            setRecentSubjects(subRes.data.slice(0, 3));

            // 2. Exams
            const examRes = await API.get("/exams");
            const allExams = [
                ...examRes.data.upcoming,
                ...examRes.data.live,
                ...examRes.data.completed
            ];
            const examsCount = allExams.length;
            setRecentExams(allExams.slice(0, 3));

            // 3. Results (Submissions sum)
            const evalRes = await API.get("/evaluation/exams");
            const resultsCount = evalRes.data.reduce((sum: number, exam: any) => sum + (exam.submissions || 0), 0);

            setMetrics({
                users: usersCount,
                subjects: subjectsCount,
                exams: examsCount,
                results: resultsCount,
            });
        } catch (err) {
            console.error("Failed to load admin dashboard summary vectors.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    return (
        <div style={container}>
            <h1 style={title}>Admin Control Center</h1>
            <p style={subtitle}>Overview of system activity and global platform footprints.</p>

            {/* KPI CARDS */}
            <div style={kpiGrid}>
                <div style={kpiCard} onClick={() => navigate("/admin/users")}>
                    <div style={kpiIconWrapper}><span style={{ fontSize: "24px" }}>👥</span></div>
                    <div>
                        <div style={kpiLabel}>Total Users</div>
                        <div style={kpiValue}>{metrics.users}</div>
                    </div>
                </div>

                <div style={kpiCard} onClick={() => navigate("/admin/subjects")}>
                    <div style={kpiIconWrapper}><span style={{ fontSize: "24px" }}>📚</span></div>
                    <div>
                        <div style={kpiLabel}>Total Subjects</div>
                        <div style={kpiValue}>{loading ? "-" : metrics.subjects}</div>
                    </div>
                </div>

                <div style={kpiCard} onClick={() => navigate("/admin/exams")}>
                    <div style={kpiIconWrapper}><span style={{ fontSize: "24px" }}>⏱️</span></div>
                    <div>
                        <div style={kpiLabel}>Total Exams</div>
                        <div style={kpiValue}>{loading ? "-" : metrics.exams}</div>
                    </div>
                </div>

                <div style={kpiCard} onClick={() => navigate("/admin/results")}>
                    <div style={kpiIconWrapper}><span style={{ fontSize: "24px" }}>📊</span></div>
                    <div>
                        <div style={kpiLabel}>Total Results</div>
                        <div style={kpiValue}>{loading ? "-" : metrics.results}</div>
                    </div>
                </div>
            </div>

            {/* SUMMARY BLOCKS */}
            <div style={summaryGrid}>

                {/* Recents: Subjects */}
                <div style={summaryBlock}>
                    <h3 style={blockTitle}>Latest Subjects Catalogued</h3>
                    <div style={feed}>
                        {recentSubjects.length === 0 && !loading && (
                            <p style={emptyText}>No subjects created.</p>
                        )}
                        {recentSubjects.map((sub: any, i) => (
                            <div key={i} style={feedItem}>
                                <div style={feedIcon}>🔖</div>
                                <div>
                                    <div style={feedTitle}>{sub.name}</div>
                                    <div style={feedSubtitle}>{new Date(sub.created_at).toLocaleDateString()}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recents: Exams */}
                <div style={summaryBlock}>
                    <h3 style={blockTitle}>Recent Exam Deployments</h3>
                    <div style={feed}>
                        {recentExams.length === 0 && !loading && (
                            <p style={emptyText}>No exams scheduled.</p>
                        )}
                        {recentExams.map((exam: any, i) => (
                            <div key={i} style={feedItem}>
                                <div style={feedIcon}>📝</div>
                                <div>
                                    <div style={feedTitle}>{exam.exam_name}</div>
                                    <div style={feedSubtitle}>Template: {exam.template_type} • Status: {exam.status}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}

const container: React.CSSProperties = {
    maxWidth: "1200px",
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
    marginBottom: "40px",
    lineHeight: "1.5"
};

const kpiGrid: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "24px",
    marginBottom: "40px"
};

const kpiCard: React.CSSProperties = {
    background: "linear-gradient(145deg, var(--bg-card) 0%, var(--bg-primary) 100%)",
    padding: "24px",
    borderRadius: "16px",
    border: "1px solid rgba(212, 175, 55, 0.2)",
    boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
    display: "flex",
    alignItems: "center",
    gap: "20px",
    cursor: "pointer",
    transition: "transform 0.2s, box-shadow 0.2s"
};

const kpiIconWrapper: React.CSSProperties = {
    width: "56px",
    height: "56px",
    borderRadius: "12px",
    background: "rgba(212, 175, 55, 0.1)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    border: "1px solid rgba(212, 175, 55, 0.3)",
    boxShadow: "inset 0 0 10px rgba(212, 175, 55, 0.2)"
};

const kpiLabel: React.CSSProperties = {
    color: "var(--text-secondary)",
    fontSize: "14px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: "4px"
};

const kpiValue: React.CSSProperties = {
    color: "var(--text-primary)",
    fontSize: "28px",
    fontWeight: 800
};

const summaryGrid: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: "24px",
};

const summaryBlock: React.CSSProperties = {
    background: "var(--bg-card)",
    padding: "30px",
    borderRadius: "16px",
    border: "1px solid var(--border-color)",
    boxShadow: "0 6px 15px rgba(0,0,0,0.1)",
};

const blockTitle: React.CSSProperties = {
    fontSize: "18px",
    fontWeight: 700,
    color: "var(--text-primary)",
    marginBottom: "20px",
    paddingBottom: "12px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.05)"
};

const feed: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "16px"
};

const feedItem: React.CSSProperties = {
    display: "flex",
    gap: "16px",
    alignItems: "center",
    padding: "16px",
    background: "var(--bg-translucent)",
    borderRadius: "12px",
    border: "1px solid rgba(255, 255, 255, 0.03)",
    transition: "background 0.2s ease"
};

const feedIcon: React.CSSProperties = {
    fontSize: "20px",
    padding: "10px",
    background: "rgba(255,255,255,0.05)",
    borderRadius: "8px"
};

const feedTitle: React.CSSProperties = {
    fontSize: "15px",
    fontWeight: 600,
    color: "var(--text-primary)",
    marginBottom: "4px"
};

const feedSubtitle: React.CSSProperties = {
    fontSize: "13px",
    color: "var(--text-secondary)"
};

const emptyText: React.CSSProperties = {
    color: "var(--text-tertiary)",
    fontStyle: "italic",
    padding: "20px 0"
};
