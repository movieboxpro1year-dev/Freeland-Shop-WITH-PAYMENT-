import React, { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import { useAuth } from "../auth.jsx";

const NAV = [
  { path: "/", label: "Vue d'ensemble", icon: "◈" },
  { path: "/orders", label: "Commandes", icon: "📋" },
  { path: "/product", label: "Produit", icon: "📦" },
  { path: "/settings", label: "Paramètres", icon: "⚙️" },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* SIDEBAR */}
      <aside style={{
        width: collapsed ? 60 : 220,
        background: "var(--bg2)",
        borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column",
        transition: "width 0.2s",
        flexShrink: 0,
        position: "sticky", top: 0, height: "100vh",
      }}>
        {/* Brand */}
        <div style={{ padding: "18px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>🛒</span>
          {!collapsed && (
            <span style={{
              fontWeight: 800, fontSize: 15,
              background: "linear-gradient(135deg,#7c5cff,#22d3ee)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>Freeland Shop</span>
          )}
          <button
            onClick={() => setCollapsed(c => !c)}
            style={{ marginLeft: "auto", background: "none", color: "var(--muted)", fontSize: 16, padding: 2 }}
          >
            {collapsed ? "→" : "←"}
          </button>
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1, padding: "12px 8px", display: "flex", flexDirection: "column", gap: 4 }}>
          {NAV.map(n => {
            const active = n.path === "/" ? location.pathname === "/" : location.pathname.startsWith(n.path);
            return (
              <Link key={n.path} to={n.path} style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "9px 10px", borderRadius: 8,
                background: active ? "rgba(124,92,255,0.15)" : "transparent",
                color: active ? "var(--purple)" : "var(--muted)",
                fontWeight: active ? 600 : 400, fontSize: 14,
                transition: "0.15s",
                textDecoration: "none",
              }}>
                <span style={{ fontSize: 16, flexShrink: 0 }}>{n.icon}</span>
                {!collapsed && n.label}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div style={{ padding: "12px 8px", borderTop: "1px solid var(--border)" }}>
          {!collapsed && (
            <div style={{ fontSize: 12, color: "var(--muted)", padding: "0 4px 8px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user?.email}
            </div>
          )}
          <button
            onClick={logout}
            style={{
              width: "100%", background: "rgba(255,78,106,0.08)", color: "var(--red)",
              border: "1px solid rgba(255,78,106,0.2)", borderRadius: 8,
              padding: "7px 10px", fontSize: 13, fontWeight: 600,
              display: "flex", alignItems: "center", gap: 8, justifyContent: collapsed ? "center" : "flex-start",
            }}
          >
            <span>⏻</span>{!collapsed && "Déconnexion"}
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main style={{ flex: 1, overflow: "auto", background: "var(--bg)" }}>
        {children}
      </main>
    </div>
  );
}
