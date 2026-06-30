import React, { useEffect, useState, useCallback } from "react";
import { getOrders, updateOrderStatus, deliverOrder } from "../api.js";
import { StatusBadge, money, fmtDate, Spinner, Btn, Card } from "../components/common.jsx";

const STATUSES = ["", "pending", "paid", "delivered", "failed", "refunded"];
const STATUS_LABELS = { "": "Tous", pending: "En attente", paid: "Payé", delivered: "Livré", failed: "Échoué", refunded: "Remboursé" };

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState(null);
  const [actionMsg, setActionMsg] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (status) params.status = status;
      const data = await getOrders(params);
      setOrders(data.orders || []);
      setTotal(data.total || 0);
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => { load(); }, [load]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      setActionMsg("Statut mis à jour");
      load();
      if (selected?.id === orderId) setSelected(s => ({ ...s, status: newStatus }));
    } catch (e) { setActionMsg(e.message); }
  };

  const handleDeliver = async (orderId) => {
    try {
      const res = await deliverOrder(orderId);
      setActionMsg("Livraison envoyée" + (res.download_link ? " ✓" : ""));
      load();
    } catch (e) { setActionMsg(e.message); }
  };

  return (
    <div style={{ padding: 28 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Commandes</h1>
      <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 24 }}>{total} commande{total !== 1 ? "s" : ""}</p>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Rechercher nom, email, produit…"
          style={{ ...inputSt, flex: 1, minWidth: 200 }}
        />
        <select value={status} onChange={e => setStatus(e.target.value)} style={inputSt}>
          {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
      </div>

      {actionMsg && (
        <div style={{ padding: "8px 14px", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 8, color: "var(--green)", fontSize: 13, marginBottom: 16 }}>
          {actionMsg} <button onClick={() => setActionMsg("")} style={{ background: "none", color: "inherit", marginLeft: 8, fontSize: 12 }}>✕</button>
        </div>
      )}

      {loading ? <Spinner /> : (
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--bg2)" }}>
                {["Client", "Produit", "Durée", "Montant", "Statut", "Date", ""].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontSize: 11, color: "var(--muted)", fontWeight: 600, textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 && (
                <tr><td colSpan={7} style={{ padding: 32, textAlign: "center", color: "var(--muted)" }}>Aucune commande</td></tr>
              )}
              {orders.map(o => (
                <tr key={o.id} style={{ borderTop: "1px solid var(--border)", cursor: "pointer" }} onClick={() => setSelected(o)}>
                  <td style={{ padding: "11px 14px", fontSize: 13 }}>{o.firstname} {o.lastname}<div style={{ fontSize: 11, color: "var(--muted)" }}>{o.email}</div></td>
                  <td style={{ padding: "11px 14px", fontSize: 13, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o.product_name}</td>
                  <td style={{ padding: "11px 14px", fontSize: 12, color: "var(--muted)" }}>{o.product_duration || "—"}</td>
                  <td style={{ padding: "11px 14px", fontSize: 13, fontWeight: 600 }}>{money(o.product_price)}</td>
                  <td style={{ padding: "11px 14px" }}><StatusBadge status={o.status} /></td>
                  <td style={{ padding: "11px 14px", fontSize: 12, color: "var(--muted)", whiteSpace: "nowrap" }}>{fmtDate(o.created_at)}</td>
                  <td style={{ padding: "11px 14px" }}>
                    <button style={{ background: "none", color: "var(--purple)", fontSize: 12, fontWeight: 600 }} onClick={e => { e.stopPropagation(); setSelected(o); }}>Détails →</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* DRAWER */}
      {selected && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 300,
          display: "flex", justifyContent: "flex-end",
        }} onClick={() => setSelected(null)}>
          <div style={{
            width: "100%", maxWidth: 440, background: "var(--bg2)",
            borderLeft: "1px solid var(--border)", padding: 28, overflowY: "auto",
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{selected.firstname} {selected.lastname}</div>
                <div style={{ color: "var(--muted)", fontSize: 13 }}>{selected.email}</div>
                {selected.phone && <div style={{ color: "var(--muted)", fontSize: 13 }}>{selected.phone}</div>}
              </div>
              <button onClick={() => setSelected(null)} style={{ background: "none", color: "var(--muted)", fontSize: 20 }}>✕</button>
            </div>

            <Row label="Produit" value={selected.product_name} />
            <Row label="Durée" value={selected.product_duration || "—"} />
            <Row label="Montant" value={money(selected.product_price)} />
            <Row label="Invoice ID" value={selected.invoice_id || "—"} />
            <Row label="Créé le" value={fmtDate(selected.created_at)} />
            <Row label="Statut" value={<StatusBadge status={selected.status} />} />

            {selected.rejection_reason && (
              <div style={{ background: "rgba(255,78,106,0.08)", border: "1px solid rgba(255,78,106,0.2)", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "var(--red)", margin: "12px 0" }}>
                {selected.rejection_reason}
              </div>
            )}

            {selected.download_link && (
              <div style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 8, padding: "10px 14px", fontSize: 13, margin: "12px 0" }}>
                <div style={{ fontWeight: 600, color: "var(--green)", marginBottom: 6 }}>Lien de livraison</div>
                <a href={selected.download_link} target="_blank" rel="noreferrer" style={{ color: "var(--cyan)", fontSize: 12, wordBreak: "break-all" }}>{selected.download_link}</a>
              </div>
            )}

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16, marginTop: 16 }}>
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 10 }}>Actions</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <Btn small variant="success" onClick={() => handleDeliver(selected.id)}>Livrer / Renvoyer</Btn>
                <Btn small variant="primary" onClick={() => handleStatusChange(selected.id, "paid")}>Marquer payé</Btn>
                <Btn small variant="ghost" onClick={() => handleStatusChange(selected.id, "refunded")}>Remboursé</Btn>
                <Btn small variant="danger" onClick={() => handleStatusChange(selected.id, "failed")}>Échoué</Btn>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
      <span style={{ color: "var(--muted)" }}>{label}</span>
      <span style={{ fontWeight: 500 }}>{value}</span>
    </div>
  );
}

const inputSt = {
  background: "var(--surface)", border: "1px solid var(--border)",
  borderRadius: 8, color: "var(--text)", fontSize: 13,
  padding: "9px 14px", outline: "none",
};
