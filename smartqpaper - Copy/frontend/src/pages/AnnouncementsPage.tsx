import React from "react";
import { useAnnouncementContext } from "../contexts/AnnouncementContext";

export default function AnnouncementsPage() {
    const { announcements } = useAnnouncementContext();

    return (
        <div style={container}>
            <h1 style={title}>Global Announcements</h1>
            <p style={subtitle}>
                Stay updated with the latest notices and academic alerts.
            </p>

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
                    <p style={{ color: "var(--text-secondary)", fontStyle: "italic", textAlign: "center", marginTop: "40px" }}>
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

const feed: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "16px"
};

const announcementCard: React.CSSProperties = {
    background: "rgba(31, 41, 55, 0.4)",
    borderLeft: "4px solid var(--accent-secondary)",
    padding: "20px",
    borderRadius: "0 8px 8px 0",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
    transition: "transform 0.2s ease, box-shadow 0.2s ease"
};

const annHeader: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px"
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
    fontSize: "16px",
    lineHeight: "1.6"
};
