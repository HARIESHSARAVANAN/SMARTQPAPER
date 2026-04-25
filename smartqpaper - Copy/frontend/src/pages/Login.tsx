import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-hot-toast";
import { ThemeLayout } from "../components/ThemeLayout";
import { ThemeToggle } from "../components/ThemeToggle";

interface TokenPayload {
  sub: string;
  role?: string;
  exp: number;
}

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) navigate("/dashboard");
  }, [navigate]);

  const handleLogin = async () => {
    if (!email || !password) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const response = await API.post("/login", formData, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      const token = response.data.access_token;
      if (!token) throw new Error("Token not received");

      localStorage.setItem("token", token);

      const decoded: TokenPayload = jwtDecode(token);
      const role = decoded.role?.toLowerCase();
      if (!role) throw new Error("Role missing");

      localStorage.setItem("role", role);
      navigate("/dashboard");

    } catch (error) {
      toast.error("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeLayout>
      {/* Absolute Top Nav for Theme Toggle */}
      <div style={{ position: "absolute", top: "30px", right: "40px", zIndex: 100 }}>
        <ThemeToggle />
      </div>
      <div style={splitLayout}>
      <style>{`
        .premium-input:focus {
          border-color: var(--accent-primary) !important;
          box-shadow: 0 0 0 4px rgba(251, 191, 36, 0.15) !important;
          background: var(--bg-overlay) !important;
        }
        .premium-btn {
          background-size: 200% auto !important;
          transition: all 0.4s ease !important;
        }
        .premium-btn:hover {
          background-position: right center !important;
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(212, 175, 55, 0.35) !important;
          color: #fff !important;
        }
        .text-link:hover {
          color: var(--accent-primary) !important;
          text-shadow: 0 0 10px rgba(251,191,36,0.3);
        }
        .eye-btn:hover {
          color: var(--accent-primary) !important;
          transform: scale(1.1);
        }
        .feature-item-hover:hover {
          transform: translateX(5px);
          color: var(--text-primary) !important;
        }
      `}</style>

      {/* LEFT SIDE - BRANDING */}
      <div style={leftSide}>
        <div style={brandContent}>
          <div style={logoIcon}>
            <span style={{ fontSize: "56px", filter: "drop-shadow(0 0 20px rgba(251, 191, 36, 0.4))" }}>🚀</span>
          </div>
          <h1 style={brandTitle}>SmartQPaper</h1>
          <p style={brandTagline}>
            Experience the future of AI-powered academic evaluation and seamless exam generation.
          </p>

          <div style={featureList}>
            <div className="feature-item-hover" style={featureItem}>
              <div style={checkIcon}>✓</div>
              <span style={{ fontWeight: 600, marginRight: "4px" }}>Automated</span> Question Papers
            </div>
            <div className="feature-item-hover" style={featureItem}>
              <div style={checkIcon}>✓</div>
              <span style={{ fontWeight: 600, marginRight: "4px" }}>Intelligent</span> Answer Evaluation
            </div>
            <div className="feature-item-hover" style={featureItem}>
              <div style={checkIcon}>✓</div>
              <span style={{ fontWeight: 600, marginRight: "4px" }}>Comprehensive</span> Analytics
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - FORM */}
      <div style={rightSide}>
        <div style={cardStyle}>
          <div style={cardGlow} />
          <div style={{ position: "relative", zIndex: 10, display: "flex", flexDirection: "column", gap: "24px" }}>

            <div style={formHeader}>
              <h2 style={titleStyle}>Welcome Back</h2>
              <p style={subtitleStyle}>Log in to access your dashboard</p>
            </div>

            <div style={inputGroup}>
              <label style={labelStyle}>Email Address</label>
              <input
                className="premium-input"
                style={inputStyle}
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div style={inputGroup}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label style={labelStyle}>Password</label>
                <span className="text-link" style={forgotPasswordLink}>Forgot?</span>
              </div>
              <div style={passwordWrapper}>
                <input
                  className="premium-input"
                  style={inputStyle}
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="eye-btn"
                  style={eyeButton}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "👁️‍🗨️" : "👁️"}
                </button>
              </div>
            </div>

            <button
              className="premium-btn"
              style={buttonStyle}
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? "Authenticating..." : "Sign In"}
            </button>

            <p style={switchText}>
              Don’t have an account?{" "}
              <span
                className="text-link"
                style={linkStyle}
                onClick={() => navigate("/register")}
              >
                Request Access
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
    </ThemeLayout>
  );
}

/* ===== Ultra-Premium SaaS Styles ===== */

const splitLayout: React.CSSProperties = {
  display: "flex",
  minHeight: "100vh",
  flexWrap: "wrap",
  background: "var(--bg-deep)",
  position: "relative",
  overflow: "hidden"
};

/* LEFT BRANDING SECTION */
const leftSide: React.CSSProperties = {
  flex: "1 1 500px",
  background: "linear-gradient(135deg, var(--bg-overlay) 0%, var(--bg-primary) 100%)",
  padding: "60px 80px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  borderRight: "1px solid rgba(255, 255, 255, 0.03)",
  position: "relative",
  minHeight: "400px",
  boxShadow: "10px 0 30px rgba(0,0,0,0.5)",
  zIndex: 5
};

const brandContent: React.CSSProperties = {
  position: "relative",
  zIndex: 10,
  maxWidth: "540px",
  marginTop: "-40px"
};

const logoIcon: React.CSSProperties = {
  marginBottom: "32px",
  display: "inline-block",
};

const brandTitle: React.CSSProperties = {
  fontSize: "48px",
  fontWeight: 800,
  color: "var(--text-primary)",
  marginBottom: "16px",
  letterSpacing: "-0.03em",
  background: "linear-gradient(90deg, var(--text-primary) 0%, var(--text-muted) 100%)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent"
};

const brandTagline: React.CSSProperties = {
  fontSize: "20px",
  color: "var(--text-secondary)",
  lineHeight: "1.7",
  marginBottom: "48px",
  fontWeight: 400,
  letterSpacing: "-0.01em"
};

const featureList: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "24px"
};

const featureItem: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  fontSize: "17px",
  color: "var(--text-muted)",
  transition: "all 0.3s ease",
  cursor: "default"
};

const checkIcon: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "28px",
  height: "28px",
  background: "linear-gradient(135deg, rgba(251,191,36,0.2) 0%, rgba(212,175,55,0.1) 100%)",
  color: "var(--accent-primary)",
  borderRadius: "50%",
  marginRight: "16px",
  fontSize: "14px",
  boxShadow: "0 0 10px rgba(251,191,36,0.15)",
  border: "1px solid rgba(251,191,36,0.3)"
};

/* RIGHT FORM SECTION */
const rightSide: React.CSSProperties = {
  flex: "1 1 500px",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: "40px",
  background: "radial-gradient(circle at bottom right, #0B1221 0%, var(--bg-deep) 100%)"
};

const cardStyle: React.CSSProperties = {
  width: "100%",
  maxWidth: "440px",
  background: "var(--bg-translucent)",
  backdropFilter: "blur(24px)",
  WebkitBackdropFilter: "blur(24px)",
  padding: "54px 48px",
  borderRadius: "24px",
  boxShadow: "0 30px 60px -12px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  position: "relative",
  overflow: "hidden"
};

const cardGlow: React.CSSProperties = {
  position: "absolute",
  top: "0",
  left: "20%",
  width: "60%",
  height: "1px",
  background: "linear-gradient(90deg, transparent, rgba(251, 191, 36, 0.8), transparent)",
  boxShadow: "0 0 15px 1px rgba(251, 191, 36, 0.5)",
  zIndex: 1
};

const formHeader: React.CSSProperties = {
  marginBottom: "12px",
  textAlign: "center"
};

const titleStyle: React.CSSProperties = {
  margin: "0 0 10px 0",
  fontSize: "32px",
  fontWeight: 800,
  color: "var(--text-primary)",
  letterSpacing: "-0.01em"
};

const subtitleStyle: React.CSSProperties = {
  margin: 0,
  color: "var(--text-secondary)",
  fontSize: "15px",
};

const inputGroup: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "10px"
};

const labelStyle: React.CSSProperties = {
  fontSize: "14px",
  fontWeight: 600,
  color: "var(--text-bright)",
  letterSpacing: "0.01em"
};

const forgotPasswordLink: React.CSSProperties = {
  fontSize: "13px",
  color: "var(--text-secondary)",
  cursor: "pointer",
  transition: "all 0.2s ease",
  fontWeight: 500
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "16px 20px",
  borderRadius: "14px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  background: "rgba(0, 0, 0, 0.2)",
  color: "var(--text-primary)",
  fontSize: "16px",
  fontWeight: 500,
  outline: "none",
  transition: "all 0.3s ease",
  boxSizing: "border-box",
  backdropFilter: "blur(10px)"
};

const passwordWrapper: React.CSSProperties = {
  position: "relative",
  display: "flex",
  alignItems: "center"
};

const eyeButton: React.CSSProperties = {
  position: "absolute",
  right: "18px",
  background: "transparent",
  border: "none",
  cursor: "pointer",
  color: "var(--text-secondary)",
  fontSize: "18px",
  padding: "4px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "all 0.2s ease"
};

const buttonStyle: React.CSSProperties = {
  width: "100%",
  padding: "18px",
  borderRadius: "14px",
  border: "none",
  backgroundImage: "linear-gradient(to right, var(--accent-secondary) 0%, #fde047 51%, var(--accent-secondary) 100%)",
  color: "var(--bg-primary)",
  fontWeight: 800,
  fontSize: "16px",
  cursor: "pointer",
  marginTop: "20px",
  letterSpacing: "0.02em",
  boxShadow: "0 4px 15px rgba(212, 175, 55, 0.2)"
};

const switchText: React.CSSProperties = {
  textAlign: "center",
  fontSize: "15px",
  color: "var(--text-secondary)",
  margin: "12px 0 0 0",
  fontWeight: 500
};

const linkStyle: React.CSSProperties = {
  color: "var(--accent-secondary)",
  cursor: "pointer",
  fontWeight: 600,
  transition: "all 0.2s ease",
  marginLeft: "6px"
};