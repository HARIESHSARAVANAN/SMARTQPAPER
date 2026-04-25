import React from "react";
import { useLoadingContext } from "../contexts/LoadingContext";

export default function Loader() {
  const { isLoading, loadingText } = useLoadingContext();

  if (!isLoading) return null;

  return (
    <div style={overlay}>
      <div style={loaderContainer}>
        <div style={spinnerStyle}></div>
        {loadingText && <div style={textStyle}>{loadingText}</div>}
      </div>
    </div>
  );
}

const overlay: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  background: "rgba(15, 23, 42, 0.7)", // Dark transparent background
  backdropFilter: "blur(4px)", // Slight blur
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 9999 // Highest z-index to be over everything
};

const loaderContainer: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "16px"
};

const spinnerStyle: React.CSSProperties = {
  width: "50px",
  height: "50px",
  border: "4px solid rgba(251, 191, 36, 0.2)", // Faded gold
  borderTop: "4px solid var(--accent-primary)", // Solid gold
  borderRadius: "50%",
  animation: "spin 1s linear infinite"
};

const textStyle: React.CSSProperties = {
  color: "var(--accent-primary)", // Premium gold
  fontSize: "16px",
  fontWeight: 600,
  letterSpacing: "0.5px"
};

// Expose animation in global CSS since inline style cannot have keyframes easily
// Add this to index.css or App.css:
// @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
