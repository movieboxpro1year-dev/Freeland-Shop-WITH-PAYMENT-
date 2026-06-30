import React, { useEffect, useState } from "react";
import { getDashboard } from "../api.js";
import { KpiCard, BarChart, Card, StatusBadge, money, fmtDate, Spinner } from "../components/common.jsx";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    getDashboard()
      .then(setData)
      .catch(e => setError(e.message));
  }, []);

  if (error) return <div style={{ padding: 40, color: "var(--red)" }}>Erreur : {error}</div>;
  if (!data) return <Spinner />;

  return (
    <div style={{ padding: 28 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Vue d'ensemble</h1>
      <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 28 }}>Tableau de bord Freeland Shop</p>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: 28 }}>
        <KpiCard label="Revenus totaux" value={money(data.revenue)} color="var(--cyan)" />
        <KpiCard label="Commandes payées" value={data.paid_count} color="var(--green)" />
        <KpiCard label="Livrées" value={data.delivered_count} color="var(--purple)" />
        <KpiCard label="En attente" value={data.pending_count} color="var(--gold)" />
        <KpiCard label="Panier moyen" value={money(data.aov)} />
        <KpiCard label="Conversion" value={`${data.conversion}%`} color="var(--cyan)" sub={`${data.total_count} visites`} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 28 }}>
        {/* Revenue chart */}
        <Card>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Revenus — 14 derniers jours</div>
          <BarChart data={data.revenue_series} valueKey="revenue" labelKey="date" height={140} />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
            <span style={{ color: "var(--muted)", fontSize: 11 }}>{data.revenue_series[0]?.date}</span>
            <span style={{ color: "var(--muted)", fontSize: 11 }}>{data.revenue_series[data.revenue_series.length - 1]?.date}</span>
          </div>
        </Card>

        {/* Top products */}
        <Card>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 14 }}>Top produits</div>
          {data.top_products.length === 0 && <div style={{ color: "var(--muted)", fontSize: 13 }}>Aucune vente</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {data.top_products.map((p, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{p.name || "—"}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>{p.count} ventes</div>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--cyan)" }}>{money(p.revenue)}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent orders */}
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>Commandes récentes</div>
          <button onClick={() => navigate("/orders")} style={{
            background: "none", color: "var(--purple)", fontSize: 13, fontWeight: 500,
          }}>Voir tout →</button>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)" }}>
              {["Client", "Produit", "Montant", "Statut", "Date"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "6px 8px", fontSize: 11, color: "var(--muted)", fontWeight: 600, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.recent_orders.map(o => (
              <tr key={o.id} style={{ borderBottom: "1px solid var(--border)", cursor: "pointer" }} onClick={() => navigate("/orders")}>
                <td style={{ padding: "10px 8px", fontSize: 13 }}>{o.firstname} {o.lastname}</td>
                <td style={{ padding: "10px 8px", fontSize: 13, color: "var(--muted)", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o.product_name}</td>
                <td style={{ padding: "10px 8px", fontSize: 13, fontWeight: 600 }}>{money(o.product_price)}</td>
                <td style={{ padding: "10px 8px" }}><StatusBadge status={o.status} /></td>
                <td style={{ padding: "10px 8px", fontSize: 12, color: "var(--muted)" }}>{fmtDate(o.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
