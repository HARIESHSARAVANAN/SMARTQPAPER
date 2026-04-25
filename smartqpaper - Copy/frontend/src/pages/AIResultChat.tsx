import { useParams } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import API from "../services/api";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AIResultChat() {

  const { examId } = useParams<{ examId: string }>();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {

    if (!input.trim()) return;

    const newMessages: Message[] = [
      ...messages,
      { role: "user", content: input }
    ];

    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {

      const res = await API.post("/ai/result-feedback", {
        exam_id: examId,
        question: input,
        history: messages
      });

      setMessages([
        ...newMessages,
        { role: "assistant", content: res.data.response }
      ]);

    } catch {

      setMessages([
        ...newMessages,
        { role: "assistant", content: "AI failed to respond." }
      ]);

    } finally {

      setLoading(false);

    }

  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div style={pageContainer}>
      <style>{`
        .chat-scroll::-webkit-scrollbar {
          width: 8px;
        }
        .chat-scroll::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.5);
          border-radius: 4px;
        }
        .chat-scroll::-webkit-scrollbar-thumb {
          background: var(--border-color);
          border-radius: 4px;
        }
        .chat-scroll::-webkit-scrollbar-thumb:hover {
          background: var(--border-hover);
        }
        .glow-btn:hover {
          box-shadow: 0 0 15px rgba(212, 175, 55, 0.4);
          transform: translateY(-1px);
        }
      `}</style>

      <div style={headerContainer}>
        <h1 style={title}>AI Result Assistant 🤖</h1>
        <p style={subtitle}>Ask anything about your exam performance or feedback.</p>
      </div>

      <div style={chatContainer} className="chat-scroll">
        {messages.length === 0 && (
          <div style={emptyState}>
            <span style={{ fontSize: '40px', display: 'block', marginBottom: '15px' }}>✨</span>
            Hello! I have analyzed your exam result. How can I help you improve?
          </div>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              display: "flex",
              justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              marginBottom: "16px",
              animation: "fadeIn 0.3s ease-in-out"
            }}
          >
            <div
              style={{
                ...bubble,
                background: msg.role === "user" ? "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-dark) 100%)" : "var(--bg-card)",
                color: msg.role === "user" ? "var(--bg-primary)" : "var(--text-primary)",
                border: msg.role === "user" ? "none" : "1px solid var(--border-color)",
                boxShadow: msg.role === "user" ? "0 4px 15px rgba(212, 175, 55, 0.2)" : "0 4px 10px rgba(0,0,0,0.2)",
                borderBottomRightRadius: msg.role === "user" ? "4px" : "16px",
                borderBottomLeftRadius: msg.role === "assistant" ? "4px" : "16px",
                fontWeight: msg.role === "user" ? 600 : 400
              }}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "16px" }}>
            <div style={{ ...bubble, background: "var(--bg-card)", color: "var(--text-secondary)", border: "1px solid var(--border-color)", fontStyle: "italic", borderBottomLeftRadius: "4px" }}>
              <span className="typing-dot">AI is thinking...</span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div style={inputContainer}>
        <input
          style={inputBox}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Ask AI about your exam result..."
        />
        <button
          className="glow-btn"
          style={sendButton}
          onClick={sendMessage}
          disabled={loading}
        >
          {loading ? "..." : "Send"}
        </button>
      </div>
    </div>
  );
}

/* ================= STYLES ================= */

const pageContainer: React.CSSProperties = {
  maxWidth: "900px",
  margin: "40px auto",
  padding: "20px",
  fontFamily: "'Inter', sans-serif"
};

const headerContainer: React.CSSProperties = {
  marginBottom: "25px",
  borderBottom: "1px solid var(--border-color)",
  paddingBottom: "15px"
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
  color: "var(--text-secondary)"
};

const chatContainer: React.CSSProperties = {
  height: "550px",
  overflowY: "auto",
  background: "var(--bg-translucent)",
  border: "1px solid var(--border-color)",
  borderRadius: "16px",
  padding: "25px",
  marginBottom: "20px",
  boxShadow: "inset 0 4px 20px rgba(0,0,0,0.2)"
};

const emptyState: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
  color: 'var(--text-muted)',
  fontSize: '16px',
  textAlign: 'center',
  opacity: 0.8
};

const bubble: React.CSSProperties = {
  maxWidth: "75%",
  padding: "14px 20px",
  borderRadius: "16px",
  fontSize: "15px",
  lineHeight: "1.6",
  wordWrap: "break-word"
};

const inputContainer: React.CSSProperties = {
  display: "flex",
  gap: "12px",
  background: "var(--bg-card)",
  padding: "10px",
  borderRadius: "14px",
  border: "1px solid var(--border-color)",
  boxShadow: "0 8px 25px rgba(0,0,0,0.3)"
};

const inputBox: React.CSSProperties = {
  flex: 1,
  padding: "14px 20px",
  borderRadius: "10px",
  border: "none",
  background: "transparent",
  color: "var(--text-primary)",
  fontSize: "15px",
  outline: "none"
};

const sendButton: React.CSSProperties = {
  padding: "12px 30px",
  background: "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-dark) 100%)",
  color: "var(--bg-primary)",
  border: "none",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: 700,
  fontSize: "15px",
  transition: "all 0.2s ease"
};