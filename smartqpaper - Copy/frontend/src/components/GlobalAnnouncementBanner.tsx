import React from "react";
import { useAnnouncementContext } from "../contexts/AnnouncementContext";

export default function GlobalAnnouncementBanner() {
  const { announcements, isBannerVisible, dismissBanner } = useAnnouncementContext();

  if (!isBannerVisible || announcements.length === 0) return null;

  const latestAnnouncement = announcements[0];

  return (
    <div style={bannerContainer}>
      <div style={contentWrapper}>
        <span style={icon}>📢</span>
        <span style={text}>{latestAnnouncement.text}</span>
      </div>
      <button style={closeBtn} onClick={dismissBanner} title="Dismiss">
        ❌
      </button>
    </div>
  );
}

const bannerContainer: React.CSSProperties = {
  background: "var(--bg-secondary)", // Darker slate
  borderBottom: "2px solid var(--accent-primary)", // Premium gold accent
  color: "var(--text-primary)",
  padding: "10px 20px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  zIndex: 100, // Ensure it's on top of everything
  width: "100%",
  boxSizing: "border-box"
};

const contentWrapper: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  flex: 1,
  justifyContent: "center"
};

const icon: React.CSSProperties = {
  fontSize: "18px"
};

const text: React.CSSProperties = {
  fontSize: "14px",
  fontWeight: 500,
  letterSpacing: "0.5px"
};

const closeBtn: React.CSSProperties = {
  background: "transparent",
  border: "none",
  cursor: "pointer",
  fontSize: "14px",
  padding: "4px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "opacity 0.2s ease",
  opacity: 0.7,
  color: "var(--text-primary)"
};
