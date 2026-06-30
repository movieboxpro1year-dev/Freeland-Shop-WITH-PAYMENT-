import React, { useEffect, useState } from "react";
import { getProduct, updateProduct } from "../api.js";
import { Spinner, Btn, Card, money } from "../components/common.jsx";

export default function Product() {
  const [product, setProduct] = useState(null);
  const [form, setForm] = useState({});
  const [featuresText, setFeaturesText] = useState("");
  const [keysText, setKeysText] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    getProduct().then(p => {
      setProduct(p);
      setForm({
        title: p.title || "",
        tagline: p.tagline || "",
        description: p.description || "",
        price: p.price || 0,
        compare_at_price: p.compare_at_price || "",
        active: p.active !== false,
        delivery_type: p.delivery_type || "redirect",
        delivery_url: p.delivery_url || "",
        delivery_email_subject: p.delivery_email_subject || "",
        delivery_email_body: p.delivery_email_body || "",
      });
      setFeaturesText((p.features || []).join("\n"));
      setKeysText((p.license_keys || []).join("\n"));
    }).catch(() => setMsg("Erreur lors du chargement du produit."));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMsg("");
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null,
        features: featuresText.split("\n").map(s => s.trim()).filter(Boolean),
        license_keys: keysText.split("\n").map(s => s.trim()).filter(Boolean),
      };
      const updated = await updateProduct(payload);
      setProduct(updated);
      setMsg("✓ Produit mis à jour");
    } catch (e) {
      setMsg("Erreur : " + e.message);
    } finally {
      setSaving(false);
    }
  };

  const field = (key, label, type = "text", placeholder = "") => (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
      <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500 }}>{label}</label>
      {type === "textarea" ? (
        <textarea value={form[key] || ""} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          placeholder={placeholder} rows={4} style={{ ...inputSt, resize: "vertical" }} />
      ) : (
        <input type={type} value={form[key] || ""} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
          placeholder={placeholder} style={inputSt} />
      )}
    </div>
  );

  // Compute live preview values
  const previewPrice = Number(form.price) || 0;
  const previewCompare = Number(form.compare_at_price) || 0;
  const previewDiscount = previewCompare > previewPrice ? Math.round((1 - previewPrice / previewCompare) * 100) : 0;
  const previewFeatures = featuresText.split("\n").map(s => s.trim()).filter(Boolean);

  return (
    <div style={{ padding: 28 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Produit</h1>
      <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 24 }}>Éditeur produit + prévisualisation</p>

      {!product ? <Spinner /> : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 24, alignItems: "start" }}>
          {/* Form */}
          <Card>
            {field("title", "Titre *")}
            {field("tagline", "Accroche courte")}
            {field("description", "Description", "textarea")}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {field("price", "Prix (DZD) *", "number")}
              {field("compare_at_price", "Prix barré (DZD)", "number")}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
              <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500 }}>Fonctionnalités (une par ligne)</label>
              <textarea value={featuresText} onChange={e => setFeaturesText(e.target.value)}
                rows={5} placeholder="Livraison instantanée&#10;Paiement CIB/EDAHABIA&#10;Support 7j/7"
                style={{ ...inputSt, resize: "vertical" }} />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
              <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500 }}>Type de livraison</label>
              <select value={form.delivery_type || "redirect"} onChange={e => setForm(f => ({ ...f, delivery_type: e.target.value }))} style={inputSt}>
                <option value="redirect">Redirect URL</option>
                <option value="file_url">Fichier URL</option>
                <option value="license_key">Clé de licence</option>
              </select>
            </div>

            {form.delivery_type !== "license_key" && field("delivery_url", "URL de livraison")}
            {form.delivery_type === "license_key" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
                <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500 }}>Clés de licence (une par ligne)</label>
                <textarea value={keysText} onChange={e => setKeysText(e.target.value)}
                  rows={5} placeholder="XXXX-XXXX-XXXX&#10;YYYY-YYYY-YYYY"
                  style={{ ...inputSt, resize: "vertical" }} />
                <span style={{ fontSize: 11, color: "var(--muted)" }}>{keysText.split("\n").filter(s => s.trim()).length} clés disponibles</span>
              </div>
            )}

            {field("delivery_email_subject", "Sujet email de livraison")}
            {field("delivery_email_body", "Corps email de livraison (utilisez {delivery_url} ou {license_key})", "textarea")}

            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <input type="checkbox" id="active" checked={form.active !== false} onChange={e => setForm(f => ({ ...f, active: e.target.checked }))} style={{ width: 16, height: 16, accentColor: "var(--purple)" }} />
              <label htmlFor="active" style={{ fontSize: 14, cursor: "pointer" }}>Produit actif (visible publiquement)</label>
            </div>

            {msg && (
              <div style={{ padding: "10px 14px", borderRadius: 8, marginBottom: 14, fontSize: 13,
                background: msg.startsWith("✓") ? "rgba(34,197,94,0.1)" : "rgba(255,78,106,0.1)",
                color: msg.startsWith("✓") ? "var(--green)" : "var(--red)",
                border: `1px solid ${msg.startsWith("✓") ? "rgba(34,197,94,0.2)" : "rgba(255,78,106,0.2)"}`,
              }}>{msg}</div>
            )}

            <Btn onClick={handleSave} disabled={saving}>
              {saving ? "Enregistrement…" : "Enregistrer les modifications"}
            </Btn>
          </Card>

          {/* Live preview */}
          <div style={{ position: "sticky", top: 20 }}>
            <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>Prévisualisation</div>
            <div style={{
              background: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: 14, overflow: "hidden",
            }}>
              <div style={{ padding: "20px 20px 14px", borderBottom: "1px solid var(--border)" }}>
                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{form.title || "Titre du produit"}</div>
                {form.tagline && <div style={{ fontSize: 13, color: "var(--muted)" }}>{form.tagline}</div>}
              </div>
              <div style={{ padding: 20 }}>
                {previewFeatures.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 16 }}>
                    {previewFeatures.map((f, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--muted)" }}>
                        <span style={{ color: "var(--green)", fontWeight: 700 }}>✓</span> {f}
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ borderTop: "1px solid var(--border)", paddingTop: 14 }}>
                  {previewCompare > previewPrice && (
                    <div style={{ fontSize: 13, color: "var(--muted)", textDecoration: "line-through", marginBottom: 4 }}>
                      {previewCompare.toLocaleString("fr-DZ")} DA
                    </div>
                  )}
                  <div style={{ fontSize: 28, fontWeight: 800, color: "var(--text)", display: "flex", alignItems: "baseline", gap: 8 }}>
                    {previewPrice.toLocaleString("fr-DZ")}
                    <span style={{ fontSize: 14, fontWeight: 400, color: "var(--muted)" }}>DA</span>
                  </div>
                  {previewDiscount > 0 && (
                    <div style={{ display: "inline-block", background: "rgba(34,197,94,0.12)", color: "var(--green)", fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 100, marginTop: 6 }}>
                      -{previewDiscount}%
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 10, textAlign: "center" }}>
              Prévisualisation en temps réel
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inputSt = {
  background: "var(--bg3)", border: "1px solid var(--border)",
  borderRadius: 8, color: "var(--text)", fontSize: 14,
  padding: "10px 14px", outline: "none", width: "100%",
};
