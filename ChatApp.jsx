import { useState, useRef, useEffect } from "react";

const BACKEND_URL = "http://localhost:8080"; // 🔁 Change to your Railway URL in prod

const SESSION_ID_KEY = "chatbot_session_id";

function getOrCreateSessionId() {
  let id = localStorage.getItem(SESSION_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_ID_KEY, id);
  }
  return id;
}

const SUGGESTED_PROMPTS = [
  "What can you help me with?",
  "Explain quantum computing simply",
  "Write a short poem about the ocean",
  "Give me 3 productivity tips",
];

export default function ChatApp() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(getOrCreateSessionId);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;

    setInput("");
    setError(null);
    setMessages((prev) => [...prev, { role: "user", content: userText }]);
    setLoading(true);

    try {
      const res = await fetch(`${BACKEND_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText, sessionId }),
      });

      const data = await res.json();

      if (!data.success) throw new Error(data.error || "Unknown error");

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch (err) {
      setError(err.message);
      setMessages((prev) => prev.slice(0, -1)); // remove optimistic user msg
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const clearChat = async () => {
    try {
      await fetch(`${BACKEND_URL}/api/chat/${sessionId}`, { method: "DELETE" });
    } catch (_) {}
    setMessages([]);
    setError(null);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={styles.root}>
      {/* Ambient background */}
      <div style={styles.bgOrb1} />
      <div style={styles.bgOrb2} />

      <div style={styles.shell}>
        {/* Header */}
        <header style={styles.header}>
          <div style={styles.headerLeft}>
            <div style={styles.avatarIcon}>✦</div>
            <div>
              <div style={styles.title}>AI Assistant</div>
              <div style={styles.subtitle}>Powered by Spring AI</div>
            </div>
          </div>
          <button onClick={clearChat} style={styles.clearBtn} title="New chat">
            ↺ New Chat
          </button>
        </header>

        {/* Messages area */}
        <div style={styles.messages}>
          {messages.length === 0 && (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>✦</div>
              <div style={styles.emptyTitle}>How can I help you today?</div>
              <div style={styles.emptySubtitle}>
                Ask anything — I'm here to assist.
              </div>
              <div style={styles.suggestions}>
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p}
                    style={styles.suggestionBtn}
                    onClick={() => sendMessage(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                ...styles.msgRow,
                justifyContent:
                  msg.role === "user" ? "flex-end" : "flex-start",
              }}
            >
              {msg.role === "assistant" && (
                <div style={styles.aiBubbleAvatar}>✦</div>
              )}
              <div
                style={
                  msg.role === "user" ? styles.userBubble : styles.aiBubble
                }
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ ...styles.msgRow, justifyContent: "flex-start" }}>
              <div style={styles.aiBubbleAvatar}>✦</div>
              <div style={styles.aiBubble}>
                <span style={styles.dots}>
                  <span>●</span>
                  <span>●</span>
                  <span>●</span>
                </span>
              </div>
            </div>
          )}

          {error && <div style={styles.errorBanner}>⚠ {error}</div>}

          <div ref={bottomRef} />
        </div>

        {/* Input bar */}
        <div style={styles.inputArea}>
          <textarea
            ref={inputRef}
            style={styles.textarea}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Type a message… (Enter to send)"
            rows={1}
            disabled={loading}
          />
          <button
            style={{
              ...styles.sendBtn,
              opacity: !input.trim() || loading ? 0.4 : 1,
            }}
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
          >
            ➤
          </button>
        </div>
        <div style={styles.footer}>
          Session: <code style={styles.code}>{sessionId.slice(0, 8)}…</code>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #060612; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.3} }
        @keyframes dot1 { 0%,100%{transform:translateY(0)} 25%{transform:translateY(-5px)} }
        @keyframes dot2 { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
        @keyframes dot3 { 0%,100%{transform:translateY(0)} 75%{transform:translateY(-5px)} }
        span[style] > span:nth-child(1) { animation: dot1 1.2s infinite; display:inline-block }
        span[style] > span:nth-child(2) { animation: dot2 1.2s infinite; display:inline-block; margin:0 3px }
        span[style] > span:nth-child(3) { animation: dot3 1.2s infinite; display:inline-block }
        textarea:focus { outline: none; }
        button:hover { filter: brightness(1.1); }
      `}</style>
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "#060612",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'DM Sans', sans-serif",
    position: "relative",
    overflow: "hidden",
    padding: "20px",
  },
  bgOrb1: {
    position: "fixed", top: "-20%", right: "-10%",
    width: "500px", height: "500px", borderRadius: "50%",
    background: "radial-gradient(circle, rgba(99,60,255,0.18) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  bgOrb2: {
    position: "fixed", bottom: "-20%", left: "-10%",
    width: "400px", height: "400px", borderRadius: "50%",
    background: "radial-gradient(circle, rgba(0,200,180,0.12) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  shell: {
    width: "100%", maxWidth: "760px",
    height: "90vh", maxHeight: "820px",
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "24px",
    backdropFilter: "blur(20px)",
    display: "flex", flexDirection: "column",
    overflow: "hidden",
    boxShadow: "0 40px 120px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)",
    position: "relative", zIndex: 1,
  },
  header: {
    padding: "20px 28px",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
    display: "flex", alignItems: "center", justifyContent: "space-between",
  },
  headerLeft: { display: "flex", alignItems: "center", gap: "14px" },
  avatarIcon: {
    width: "42px", height: "42px", borderRadius: "12px",
    background: "linear-gradient(135deg, #6330ff, #00c8b4)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "18px", color: "#fff", fontFamily: "'Syne', sans-serif",
  },
  title: {
    fontFamily: "'Syne', sans-serif", fontWeight: 700,
    fontSize: "16px", color: "#f0eeff",
  },
  subtitle: { fontSize: "12px", color: "rgba(255,255,255,0.4)", marginTop: "2px" },
  clearBtn: {
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
    color: "rgba(255,255,255,0.5)", padding: "7px 14px", borderRadius: "10px",
    cursor: "pointer", fontSize: "13px", fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.2s",
  },
  messages: {
    flex: 1, overflowY: "auto", padding: "24px 28px",
    display: "flex", flexDirection: "column", gap: "16px",
    scrollbarWidth: "thin", scrollbarColor: "rgba(255,255,255,0.1) transparent",
  },
  emptyState: {
    flex: 1, display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    textAlign: "center", padding: "40px 20px", gap: "12px",
  },
  emptyIcon: {
    fontSize: "40px",
    background: "linear-gradient(135deg, #6330ff, #00c8b4)",
    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
    fontFamily: "'Syne', sans-serif",
  },
  emptyTitle: {
    fontFamily: "'Syne', sans-serif", fontWeight: 700,
    fontSize: "22px", color: "#f0eeff",
  },
  emptySubtitle: { color: "rgba(255,255,255,0.4)", fontSize: "14px" },
  suggestions: {
    display: "flex", flexWrap: "wrap", gap: "10px",
    justifyContent: "center", marginTop: "20px",
  },
  suggestionBtn: {
    background: "rgba(99,48,255,0.1)", border: "1px solid rgba(99,48,255,0.3)",
    color: "rgba(200,190,255,0.85)", padding: "9px 16px", borderRadius: "50px",
    cursor: "pointer", fontSize: "13px", fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.2s",
  },
  msgRow: { display: "flex", alignItems: "flex-end", gap: "10px" },
  aiBubbleAvatar: {
    width: "30px", height: "30px", borderRadius: "8px", flexShrink: 0,
    background: "linear-gradient(135deg, #6330ff, #00c8b4)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "13px", color: "#fff",
  },
  userBubble: {
    background: "linear-gradient(135deg, #6330ff, #4a20e0)",
    color: "#fff", padding: "12px 18px", borderRadius: "18px 18px 4px 18px",
    maxWidth: "72%", fontSize: "14px", lineHeight: "1.6",
    boxShadow: "0 4px 20px rgba(99,48,255,0.3)",
  },
  aiBubble: {
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
    color: "rgba(240,238,255,0.9)", padding: "12px 18px",
    borderRadius: "18px 18px 18px 4px",
    maxWidth: "72%", fontSize: "14px", lineHeight: "1.7",
  },
  dots: { display: "flex", gap: "3px", alignItems: "center" },
  errorBanner: {
    background: "rgba(255,60,60,0.1)", border: "1px solid rgba(255,60,60,0.25)",
    color: "#ff8080", padding: "10px 16px", borderRadius: "10px",
    fontSize: "13px",
  },
  inputArea: {
    padding: "16px 20px",
    borderTop: "1px solid rgba(255,255,255,0.06)",
    display: "flex", gap: "10px", alignItems: "flex-end",
  },
  textarea: {
    flex: 1, background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)", borderRadius: "14px",
    color: "#f0eeff", padding: "12px 16px", fontSize: "14px",
    fontFamily: "'DM Sans', sans-serif", resize: "none",
    lineHeight: "1.5", minHeight: "48px", maxHeight: "140px",
    transition: "border-color 0.2s",
  },
  sendBtn: {
    width: "48px", height: "48px", borderRadius: "14px",
    background: "linear-gradient(135deg, #6330ff, #00c8b4)",
    border: "none", color: "#fff", fontSize: "18px",
    cursor: "pointer", flexShrink: 0, transition: "opacity 0.2s",
  },
  footer: {
    textAlign: "center", padding: "8px",
    fontSize: "11px", color: "rgba(255,255,255,0.2)",
  },
  code: { fontFamily: "monospace", color: "rgba(255,255,255,0.3)" },
};
