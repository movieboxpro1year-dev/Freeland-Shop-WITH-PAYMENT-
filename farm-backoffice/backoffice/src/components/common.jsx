import React from "react";

// ─── STATUS BADGE ─────────────────────────────────────────────────────────────
const STATUS_COLORS = {
  pending: { bg: "rgba(255,206,92,0.15)", color: "#ffce5c", label: "En attente" },
  paid: { bg: "rgba(34,211,238,0.15)", color: "#22d3ee", label: "Payé" },
  delivered: { bg: "rgba(34,197,94,0.15)", color: "#22c55e", label: "Livré" },
  failed: { bg: "rgba(255,78,106,0.15)", color: "#ff4e6a", label: "Échoué" },
  refunded: { bg: "rgba(136,136,170,0.15)", color: "#8888aa", label: "Remboursé" },
};

export function StatusBadge({ status }) {
  const s = STATUS_COLORS[status] || { bg: "rgba(255,255,255,0.08)", color: "#e8e8f0", label: status };
  return (
    <span style={{
      background: s.bg, color: s.color,
      fontSize: "11px", fontWeight: 600, padding: "3px 9px",
      borderRadius: "100px", letterSpacing: "0.04em",
    }}>
      {s.label}
    </span>
  );
}

// ─── MONEY FORMATTER ─────────────────────────────────────────────────────────
export function money(amount) {
  if (amount == null) return "—";
  return `${Number(amount).toLocaleString("fr-DZ")} DA`;
}

// ─── DATE FORMATTER ──────────────────────────────────────────────────────────
export function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

// ─── SIMPLE SVG BAR CHART ────────────────────────────────────────────────────
export function BarChart({ data = [], valueKey = "revenue", labelKey = "date", height = 160 }) {
  if (!data.length) return <div style={{ color: "var(--muted)", fontSize: 13, padding: 16 }}>Aucune donnée</div>;
  const max = Math.max(...data.map(d => d[valueKey] || 0), 1);
  const barW = Math.max(4, Math.floor(480 / data.length) - 3);
  const gap = 3;
  const totalW = data.length * (barW + gap);

  return (
    <svg viewBox={`0 0 ${totalW} ${height}`} style={{ width: "100%", height }} preserveAspectRatio="none">
      {data.map((d, i) => {
        const val = d[valueKey] || 0;
        const barH = Math.max(2, (val / max) * (height - 20));
        const x = i * (barW + gap);
        const y = height - barH;
        return (
          <g key={i}>
            <rect x={x} y={y} width={barW} height={barH}
              fill="var(--purple)" rx={2} opacity={0.85} />
            {val > 0 && (
              <title>{`${d[labelKey]}: ${money(val)}`}</title>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ─── CARD ────────────────────────────────────────────────────────────────────
export function Card({ children, style = {} }) {
  return (
    <div style={{
      background: "var(--surface)", border: "1px solid var(--border)",
      borderRadius: 12, padding: 20, ...style
    }}>
      {children}
    </div>
  );
}

// ─── KPI CARD ─────────────────────────────────────────────────────────────────
export function KpiCard({ label, value, sub, color = "var(--purple)" }) {
  return (
    <Card>
      <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color, marginBottom: 4 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: "var(--muted)" }}>{sub}</div>}
    </Card>
  );
}

// ─── SPINNER ─────────────────────────────────────────────────────────────────
export function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 40 }}>
      <div style={{
        width: 28, height: 28, border: "3px solid var(--border)",
        borderTopColor: "var(--purple)", borderRadius: "50%",
        animation: "spin 0.7s linear infinite",
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ─── BTN ─────────────────────────────────────────────────────────────────────
export function Btn({ children, onClick, variant = "primary", disabled, style = {}, small }) {
  const base = {
    padding: small ? "6px 14px" : "9px 18px",
    borderRadius: 8, fontWeight: 600, fontSize: small ? 12 : 13,
    transition: "opacity 0.2s", cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.5 : 1, ...style,
  };
  const styles = {
    primary: { ...base, background: "var(--purple)", color: "#fff" },
    danger: { ...base, background: "rgba(255,78,106,0.15)", color: "var(--red)", border: "1px solid rgba(255,78,106,0.3)" },
    ghost: { ...base, background: "transparent", color: "var(--muted)", border: "1px solid var(--border)" },
    success: { ...base, background: "rgba(34,197,94,0.15)", color: "var(--green)", border: "1px solid rgba(34,197,94,0.3)" },
  };
  return <button style={styles[variant] || styles.primary} onClick={onClick} disabled={disabled}>{children}</button>;
}
