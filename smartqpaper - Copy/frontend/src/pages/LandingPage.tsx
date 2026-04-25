import React from "react";
import { useNavigate } from "react-router-dom";
import { ThemeToggle } from "../components/ThemeToggle";
import { ThemeLayout } from "../components/ThemeLayout";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <ThemeLayout>
      <div style={containerStyle}>
        
        {/* Absolute Top Nav for Theme Toggle */}
        <div style={navStyle}>
          <ThemeToggle />
        </div>

        {/* Main Hero */}
        <div style={contentStyle}>
          <div style={pillBadge}>✨ Revolutionizing Examination Systems</div>
          
          <h1 style={titleStyle}>
            <span style={{ color: "var(--text-primary)" }}>Smart</span>
            <span style={{ color: "var(--accent-primary)" }}>QPaper</span>
          </h1>
          
          <h2 style={subtitleStyle}>AI Powered Exam System</h2>
          
          <p style={descriptionStyle}>
            Automate question paper generation, conduct secure exams, and experience
            intelligent, instant evaluation and analysis.
          </p>

        <div style={buttonContainer}>
          <button style={btnStyle} onClick={() => navigate("/login")}>
            Get Started
          </button>
          <a href="#features" style={secondaryLink}>Learn More</a>
        </div>
      </div>

        {/* STACKED FEATURE CARDS */}
        <div id="features" style={featureStackContainer}>
          <StickyFeatureCard 
            icon="⚡"
            title="AI Content Generation"
            desc="Instantly synthesize balanced question papers mapped precisely to curriculum outlines, eliminating hours of manual structuring and drafting out of the equation."
            index={0}
          />
          <StickyFeatureCard 
            icon="✅"
            title="Smart Evaluation Engine"
            desc="Experience multi-modal AI grading loops that assess handwritten logic, typed code, and verbal presentations instantaneously against robust instructor rubrics."
            index={1}
          />
          <StickyFeatureCard 
            icon="📊"
            title="Deep Performance Analytics"
            desc="Track longitudinal student growth with comprehensive data arrays showing exact categorical weaknesses relative to class averages."
            index={2}
          />
          <StickyFeatureCard 
            icon="🛡️"
            title="Secure Enclave Proctoring"
            desc="Deploy impenetrable browser locks that natively flag tab-switching, unauthorized text extraction, and multiple continuous violations."
            index={3}
          />
        </div>
      </div>
    </ThemeLayout>
  );
}

function StickyFeatureCard({ icon, title, desc, index }: { icon: string, title: string, desc: string, index: number }) {
  return (
    <div style={{
      ...stickyCardStyle,
      top: `calc(120px + ${index * 40}px)`, 
      zIndex: 10 + index
    }}>
      <div style={cardHeader}>
        <div style={cardIcon}>{icon}</div>
        <h3 style={cardTitle}>{title}</h3>
      </div>
      <p style={cardDesc}>{desc}</p>
    </div>
  );
}

/* ================= STYLES ================= */

const containerStyle: React.CSSProperties = {
  minHeight: "100vh",
  color: "var(--text-primary)",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  position: "relative",
  padding: "40px",
  paddingTop: "80px",
  fontFamily: "'Inter', sans-serif"
};

const navStyle: React.CSSProperties = {
  position: "absolute",
  top: "30px",
  right: "40px",
  zIndex: 100
};

const contentStyle: React.CSSProperties = {
  position: "relative",
  zIndex: 1,
  textAlign: "center",
  maxWidth: "800px",
  marginTop: "40px"
};

const pillBadge: React.CSSProperties = {
  display: "inline-block",
  padding: "8px 16px",
  background: "rgba(212, 175, 55, 0.1)",
  border: "1px solid rgba(212, 175, 55, 0.3)",
  borderRadius: "50px",
  color: "var(--accent-primary)",
  fontSize: "14px",
  fontWeight: 600,
  marginBottom: "30px",
  boxShadow: "0 0 15px rgba(212, 175, 55, 0.2)"
};

const titleStyle: React.CSSProperties = {
  fontSize: "72px",
  fontWeight: 900,
  margin: "0 0 10px 0",
  letterSpacing: "-2px",
  lineHeight: "1.1"
};

const subtitleStyle: React.CSSProperties = {
  fontSize: "32px",
  fontWeight: 700,
  color: "var(--text-bright)",
  margin: "0 0 24px 0",
  letterSpacing: "-0.5px"
};

const descriptionStyle: React.CSSProperties = {
  fontSize: "18px",
  lineHeight: "1.6",
  color: "var(--text-secondary)",
  marginBottom: "40px",
  maxWidth: "600px",
  margin: "0 auto 40px auto"
};

const buttonContainer: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "24px"
};

const btnStyle: React.CSSProperties = {
  padding: "16px 40px",
  background: "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-dark) 100%)",
  color: "var(--bg-primary)",
  border: "none",
  borderRadius: "8px",
  fontSize: "18px",
  fontWeight: 800,
  cursor: "pointer",
  transition: "transform 0.2s ease, box-shadow 0.2s ease",
  boxShadow: "0 4px 15px rgba(212, 175, 55, 0.4)"
};

const secondaryLink: React.CSSProperties = {
  color: "var(--text-primary)",
  fontSize: "16px",
  fontWeight: 600,
  textDecoration: "none",
  borderBottom: "1px solid rgba(248, 250, 252, 0.3)",
  paddingBottom: "2px",
  transition: "border-color 0.2s ease"
};

const featureStackContainer: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "30px", // Spacing when scrolling naturally
  width: "100%",
  maxWidth: "900px",
  marginTop: "120px",
  paddingBottom: "200px", // Space to scroll past the stack
  position: "relative",
  zIndex: 1
};

const stickyCardStyle: React.CSSProperties = {
  position: "sticky",
  background: "var(--bg-card)",
  border: "1px solid var(--border-color)",
  borderTop: "1px solid rgba(255, 255, 255, 0.1)", // Premium highlight
  borderRadius: "24px",
  padding: "40px",
  textAlign: "left",
  boxShadow: "0 -10px 40px rgba(0, 0, 0, 0.2)",
  transition: "transform 0.2s ease, border-color 0.2s ease",
  minHeight: "220px",
};

const cardHeader: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "16px",
  marginBottom: "16px"
};

const cardIcon: React.CSSProperties = {
  fontSize: "40px",
};

const cardTitle: React.CSSProperties = {
  fontSize: "26px",
  fontWeight: 800,
  color: "var(--text-primary)",
  margin: 0
};

const cardDesc: React.CSSProperties = {
  fontSize: "18px",
  color: "var(--text-secondary)",
  lineHeight: "1.6",
  margin: 0,
  marginLeft: "56px" // Indent past the icon
};
