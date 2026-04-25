import React, { useEffect, useState } from "react";
import API from "../services/api";

interface UserData {
    id: number;
    name: string;
    email: string;
    role: string;
}

export default function AdminUsers() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        try {
            const response = await API.get("/users");
            setUsers(response.data);
        } catch (err) {
            console.error("Failed to fetch users array.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    return (
        <div style={container}>
            <h1 style={title}>Registered Users</h1>
            <p style={subtitle}>Global directory of all platform users. Configuration is currently locked for stability.</p>

            <div style={card}>
                {loading ? (
                    <div style={{ padding: "40px", color: "var(--text-secondary)", textAlign: "center" }}>
                        Parsing active user vectors...
                    </div>
                ) : (
                    <table style={table}>
                        <thead>
                            <tr>
                                <th style={th}>ID</th>
                                <th style={th}>Name</th>
                                <th style={th}>Email</th>
                                <th style={th}>System Role</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u) => (
                                <tr key={u.id} style={tr}>
                                    <td style={td}>#{u.id}</td>
                                    <td style={{ ...td, fontWeight: 600, color: "var(--text-primary)" }}>{u.name}</td>
                                    <td style={{ ...td, color: "var(--text-secondary)" }}>{u.email}</td>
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
                                                    u.role === "admin"
                                                        ? "rgba(239, 68, 68, 0.1)"
                                                        : u.role === "teacher"
                                                            ? "rgba(59, 130, 246, 0.1)"
                                                            : "rgba(52, 211, 153, 0.1)",
                                                color:
                                                    u.role === "admin"
                                                        ? "var(--danger)"
                                                        : u.role === "teacher"
                                                            ? "#3b82f6"
                                                            : "var(--success)",
                                                border:
                                                    u.role === "admin"
                                                        ? "1px solid rgba(239, 68, 68, 0.2)"
                                                        : u.role === "teacher"
                                                            ? "1px solid rgba(59, 130, 246, 0.2)"
                                                            : "1px solid rgba(52, 211, 153, 0.2)"
                                            }}
                                        >
                                            {u.role}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

const container: React.CSSProperties = {
    maxWidth: "1000px",
    margin: "0 auto",
    fontFamily: "'Inter', sans-serif"
};

const title: React.CSSProperties = {
    fontSize: "28px",
    fontWeight: 800,
    color: "var(--text-primary)",
    marginBottom: "8px",
    letterSpacing: "-0.5px"
};

const subtitle: React.CSSProperties = {
    fontSize: "15px",
    color: "var(--text-secondary)",
    marginBottom: "25px",
    lineHeight: "1.5"
};

const card: React.CSSProperties = {
    background: "var(--bg-card)",
    borderRadius: "12px",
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
    cursor: "default"
};

const td: React.CSSProperties = {
    padding: "16px 20px",
    borderBottom: "1px solid var(--border-color)",
    fontSize: "15px"
};
