import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [text, setText] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dark, setDark] = useState(
    localStorage.getItem("theme") === "dark"
  );

  const navigate = useNavigate();

  /* 🔐 AUTH PROTECTION */
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/");
  }, [navigate]);

  /* 🌙 SAVE THEME */
  useEffect(() => {
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  /* 🤖 SEND MESSAGE */
  const handleCheck = async () => {
    if (!text.trim()) return;

    const userMsg = text;

    setChat((prev) => [...prev, { type: "user", text: userMsg }]);
    setText("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/grammar/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: userMsg }),
      });

      const data = await res.json();

      setChat((prev) => [
        ...prev,
        {
          type: "bot",
          text: res.ok ? data.result : "❌ " + data.message,
        },
      ]);
    } catch (error) {
      setChat((prev) => [
        ...prev,
        { type: "bot", text: "❌ Server not responding" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  /* 🚪 LOGOUT */
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const theme = dark ? darkStyles : lightStyles;

  return (
    <div style={theme.page}>
      <div style={theme.card}>
        {/* HEADER */}
        <div style={theme.header}>
          <h2>Grammar Chatbot 🤖</h2>
          <button onClick={() => setDark(!dark)} style={theme.toggle}>
            {dark ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>

        {/* CHAT BOX */}
        <div style={theme.chatBox}>
          {chat.map((msg, index) => (
            <div
              key={index}
              className="fade-in"
              style={{
                ...theme.message,
                alignSelf:
                  msg.type === "user" ? "flex-end" : "flex-start",
                background:
                  msg.type === "user"
                    ? theme.userBubble
                    : theme.botBubble,
                color: msg.type === "user" ? "#fff" : "#000",
              }}
            >
              {msg.text}
            </div>
          ))}

          {loading && (
            <div
              className="fade-in"
              style={{
                ...theme.message,
                background: theme.botBubble,
                alignSelf: "flex-start",
              }}
            >
              🤖 Thinking...
            </div>
          )}
        </div>

        {/* INPUT */}
        <textarea
          placeholder="Type a sentence to check grammar..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={theme.textarea}
        />

        <button onClick={handleCheck} style={theme.button}>
          Send
        </button>

        <button onClick={handleLogout} style={theme.logout}>
          Logout
        </button>
      </div>

      {/* ANIMATIONS */}
      <style>
        {`
          .fade-in {
            animation: fadeSlide 0.35s ease-in;
          }
          @keyframes fadeSlide {
            from {
              opacity: 0;
              transform: translateY(8px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>
    </div>
  );
}

/* 🌞 LIGHT THEME */
const lightStyles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(120deg,#e3f2fd,#f1f8e9)",
  },
  card: {
    width: "650px",
    padding: "25px",
    borderRadius: "16px",
    background: "#ffffff",
    boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },
  toggle: {
    padding: "6px 12px",
    borderRadius: "6px",
    border: "none",
    cursor: "pointer",
  },
  chatBox: {
    display: "flex",
    flexDirection: "column",
    height: "300px",
    overflowY: "auto",
    padding: "10px",
    background: "#f8fafc",
    borderRadius: "8px",
    marginBottom: "10px",
  },
  message: {
    padding: "10px",
    borderRadius: "10px",
    marginBottom: "8px",
    maxWidth: "80%",
    whiteSpace: "pre-line",
    fontSize: "14px",
  },
  userBubble: "#2563eb",
  botBubble: "#e5e7eb",
  textarea: {
    height: "70px",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    marginBottom: "10px",
  },
  button: {
    padding: "12px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
  logout: {
    marginTop: "10px",
    padding: "10px",
    background: "#ef4444",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
};

/* 🌙 DARK THEME */
const darkStyles = {
  ...lightStyles,
  page: {
    ...lightStyles.page,
    background: "linear-gradient(120deg,#020617,#0f172a)",
  },
  card: {
    ...lightStyles.card,
    background: "#020617",
    color: "#f8fafc",
  },
  chatBox: {
    ...lightStyles.chatBox,
    background: "#020617",
  },
  userBubble: "#3b82f6",
  botBubble: "#1e293b",
};

export default Dashboard;
