import React, { useState } from "react";
import { useAnnouncementContext } from "../contexts/AnnouncementContext";

export default function AdminAnnouncements() {
    const { announcements, addAnnouncement } = useAnnouncementContext();
    const [input, setInput] = useState("");

    const handlePost = () => {
        if (!input.trim()) return;
        addAnnouncement(input);
        setInput("");
    };

    return (
        <div style={container}>
            <h1 style={title}>System Announcements</h1>
            <p style={subtitle}>
                Broadcast global notices to students and faculty. Updates are ephemeral per session.
            </p>

            <div style={publishCard}>
                <h3 style={{ margin: "0 0 15px 0", color: "var(--text-primary)", fontSize: "16px" }}>
                    Publish New Announcement
                </h3>
                <div style={{ display: "flex", gap: "12px" }}>
                    <input
                        style={inputBox}
                        placeholder="Type your announcement here..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handlePost()}
                    />
                    <button style={btn} onClick={handlePost}>
                        Broadcast
                    </button>
                </div>
            </div>

            <div style={feed}>
                {announcements.map((ann) => (
                    <div key={ann.id} style={announcementCard}>
                        <div style={annHeader}>
                            <span style={badge}>Global Notice</span>
                            <span style={dateText}>{ann.date}</span>
                        </div>
                        <p style={annText}>{ann.text}</p>
                    </div>
                ))}
                {announcements.length === 0 && (
                    <p style={{ color: "var(--text-secondary)", fontStyle: "italic" }}>
                        No active announcements.
                    </p>
                )}
            </div>
        </div>
    );
}

const container: React.CSSProperties = {
    maxWidth: "800px",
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
    marginBottom: "30px",
    lineHeight: "1.5"
};

const publishCard: React.CSSProperties = {
    background: "var(--bg-card)",
    padding: "20px",
    borderRadius: "12px",
    border: "1px solid var(--border-color)",
    marginBottom: "30px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.1)"
};

const inputBox: React.CSSProperties = {
    flex: 1,
    padding: "12px 16px",
    background: "rgba(15, 23, 42, 0.5)",
    border: "1px solid var(--border-hover)",
    borderRadius: "8px",
    color: "var(--text-primary)",
    fontSize: "15px",
    outline: "none"
};

const btn: React.CSSProperties = {
    padding: "12px 24px",
    background: "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-dark) 100%)",
    color: "var(--bg-primary)",
    border: "none",
    borderRadius: "8px",
    fontWeight: 700,
    cursor: "pointer",
    transition: "box-shadow 0.2s"
};

const feed: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "16px"
};

const announcementCard: React.CSSProperties = {
    background: "rgba(31, 41, 55, 0.4)",
    borderLeft: "4px solid var(--accent-secondary)",
    padding: "16px 20px",
    borderRadius: "0 8px 8px 0",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
};

const annHeader: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px"
};

const badge: React.CSSProperties = {
    background: "rgba(212, 175, 55, 0.1)",
    color: "var(--accent-secondary)",
    padding: "4px 8px",
    borderRadius: "4px",
    fontSize: "12px",
    fontWeight: 700,
    textTransform: "uppercase"
};

const dateText: React.CSSProperties = {
    fontSize: "13px",
    color: "var(--text-tertiary)"
};

const annText: React.CSSProperties = {
    margin: 0,
    color: "var(--text-bright)",
    fontSize: "15px",
    lineHeight: "1.5"
};
