import React from 'react';

export const ThemeLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div style={layoutStyle}>
      {/* Ambient background glows inherited from premium login */}
      <div style={glowCircle1} />
      <div style={glowCircle2} />
      <div style={glowCircle3} />
      
      <div style={contentStyle}>
        {children}
      </div>
    </div>
  );
};

const layoutStyle: React.CSSProperties = {
  position: "relative",
  minHeight: "100vh",
  width: "100%",
  backgroundColor: "var(--bg-primary)",
  overflowX: "clip" // Critical fix: 'hidden' absolutely breaks position: sticky across the entire DOM tree.
};

const contentStyle: React.CSSProperties = {
  position: "relative",
  zIndex: 10,
  minHeight: "100vh"
};

const glowCircle1: React.CSSProperties = {
  position: "fixed",
  top: "-15%",
  left: "-10%",
  width: "70vw",
  height: "70vw",
  background: "radial-gradient(circle, var(--glow-1) 0%, transparent 60%)",
  zIndex: 0,
  pointerEvents: "none",
  filter: "blur(40px)" // Massive diffuse bloom
};

const glowCircle2: React.CSSProperties = {
  position: "fixed",
  bottom: "-20%",
  right: "-10%",
  width: "80vw",
  height: "80vw",
  background: "radial-gradient(circle, var(--glow-2) 0%, transparent 60%)",
  zIndex: 0,
  pointerEvents: "none",
  filter: "blur(50px)"
};

const glowCircle3: React.CSSProperties = {
  position: "fixed",
  top: "30%",
  left: "40%",
  transform: "translate(-50%, -50%)",
  width: "60vw",
  height: "60vw",
  background: "radial-gradient(circle, var(--glow-3) 0%, transparent 60%)",
  zIndex: 0,
  pointerEvents: "none",
  filter: "blur(60px)"
};
