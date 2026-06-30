import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(err.message || "Identifiants incorrects");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", background: "var(--bg)", padding: 16,
    }}>
      <div style={{
        background: "var(--surface)", border: "1px solid var(--border)",
        borderRadius: 16, padding: 40, width: "100%", maxWidth: 380,
      }}>
        <div style={{
          fontWeight: 800, fontSize: 22, marginBottom: 4,
          background: "linear-gradient(135deg,#7c5cff,#22d3ee)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
        }}>
          Freeland Shop
        </div>
        <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 28 }}>Administration</div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500 }}>Email</label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="admin@freeland.shop" required
              style={inputStyle}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500 }}>Mot de passe</label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" required
              style={inputStyle}
            />
          </div>
          {error && (
            <div style={{
              color: "var(--red)", fontSize: 13, padding: "10px 14px",
              background: "rgba(255,78,106,0.08)", borderRadius: 8,
              border: "1px solid rgba(255,78,106,0.2)",
            }}>{error}</div>
          )}
          <button type="submit" disabled={loading} style={{
            background: "linear-gradient(135deg, var(--purple), #5a3fd8)",
            color: "#fff", fontWeight: 700, fontSize: 14, padding: "13px",
            borderRadius: 10, opacity: loading ? 0.6 : 1,
          }}>
            {loading ? "Connexion…" : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}

const inputStyle = {
  background: "var(--bg3)", border: "1px solid var(--border)",
  borderRadius: 8, color: "var(--text)", fontSize: 14,
  padding: "10px 14px", outline: "none", width: "100%",
};
