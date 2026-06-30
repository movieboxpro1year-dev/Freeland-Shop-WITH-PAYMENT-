import React, { useEffect, useState } from "react";
import { getSettings, getSlickPayHealth } from "../api.js";
import { Card, Spinner, Btn } from "../components/common.jsx";

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(false);

  useEffect(() => {
    getSettings().then(setSettings);
  }, []);

  const checkHealth = async () => {
    setHealthLoading(true);
    try {
      const h = await getSlickPayHealth();
      setHealth(h);
    } catch (e) {
      setHealth({ ok: false, reason: e.message });
    } finally {
      setHealthLoading(false);
    }
  };

  if (!settings) return <Spinner />;

  return (
    <div style={{ padding: 28 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Paramètres</h1>
      <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 28 }}>Configuration de la boutique et intégration SlickPay</p>

      <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 600 }}>
        {/* Store info */}
        <Card>
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 16 }}>Boutique</div>
          <Row label="Nom" value={settings.store_name} />
          <Row label="Clé SlickPay" value={settings.key_configured ? "✓ Configurée" : "✗ Non configurée"} color={settings.key_configured ? "var(--green)" : "var(--red)"} />
          <Row label="Environnement" value={settings.slickpay_env === "production" ? "🟢 Production" : "🟡 Sandbox"} />
          <Row label="Frais (fees)" value={`${settings.slickpay_fees ?? 100} — ${settings.slickpay_fees === 100 ? "Client paie la commission" : settings.slickpay_fees === 0 ? "Marchand paie la commission" : "Partagé"}`} />
          <Row label="Compte par défaut" value={settings.slickpay_account || "Compte par défaut SlickPay"} />
          <div style={{ marginTop: 14, padding: "12px 14px", background: "rgba(124,92,255,0.08)", borderRadius: 8, fontSize: 12, color: "var(--muted)", lineHeight: 1.6 }}>
            💡 Pour modifier la clé SlickPay, l'environnement ou les frais, éditez le fichier <code style={{ color: "var(--purple)" }}>.env</code> du backend et redémarrez le serveur.
          </div>
        </Card>

        {/* SlickPay health */}
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 15 }}>Santé SlickPay</div>
            <Btn small onClick={checkHealth} disabled={healthLoading}>
              {healthLoading ? "Vérification…" : "Vérifier la connexion"}
            </Btn>
          </div>

          {!health && !healthLoading && (
            <div style={{ color: "var(--muted)", fontSize: 13 }}>Cliquez sur "Vérifier la connexion" pour tester l'API SlickPay.</div>
          )}

          {healthLoading && <Spinner />}

          {health && !healthLoading && (
            <div>
              <div style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "12px 14px", borderRadius: 8, marginBottom: 14,
                background: health.ok ? "rgba(34,197,94,0.08)" : "rgba(255,78,106,0.08)",
                border: `1px solid ${health.ok ? "rgba(34,197,94,0.2)" : "rgba(255,78,106,0.2)"}`,
              }}>
                <span style={{ fontSize: 18 }}>{health.ok ? "✅" : "❌"}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: health.ok ? "var(--green)" : "var(--red)" }}>
                    {health.ok ? "Connexion réussie" : "Erreur de connexion"}
                  </div>
                  {health.reason && <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{health.reason}</div>}
                </div>
              </div>

              {health.ok && (
                <>
                  <Row label="Authentifié" value={health.authenticated ? "✓ Oui" : "✗ Non"} color={health.authenticated ? "var(--green)" : "var(--red)"} />
                  <Row label="RIB lié" value={health.has_rib ? `✓ ${health.accounts} compte(s)` : "✗ Aucun RIB lié"} color={health.has_rib ? "var(--green)" : "var(--red)"} />
                  {!health.has_rib && (
                    <div style={{ marginTop: 10, padding: "10px 14px", background: "rgba(255,206,92,0.08)", border: "1px solid rgba(255,206,92,0.2)", borderRadius: 8, fontSize: 12, color: "var(--gold)" }}>
                      ⚠️ Aucun RIB n'est lié à votre compte SlickPay. Les créations de factures échoueront. Ajoutez un RIB depuis votre tableau de bord SlickPay.
                    </div>
                  )}
                  {health.accounts_list?.length > 0 && (
                    <div style={{ marginTop: 12 }}>
                      <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>Comptes bancaires</div>
                      {health.accounts_list.map((a, i) => (
                        <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                          <span>{a.title || `Compte #${a.id}`}</span>
                          {a.default === 1 && <span style={{ fontSize: 11, background: "rgba(124,92,255,0.15)", color: "var(--purple)", padding: "2px 8px", borderRadius: 100, fontWeight: 600 }}>Défaut</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </Card>

        {/* Payment info */}
        <Card>
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 14 }}>Informations de paiement</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13, color: "var(--muted)", lineHeight: 1.7 }}>
            <div>🏦 <strong style={{ color: "var(--text)" }}>SATIM</strong> — Plateforme de paiement sécurisée algérienne</div>
            <div>💳 <strong style={{ color: "var(--text)" }}>CIB & EDAHABIA</strong> — Cartes bancaires algériennes acceptées</div>
            <div>💰 <strong style={{ color: "var(--text)" }}>Devise</strong> — Dinar Algérien (DZD), montant minimum 100 DA</div>
            <div>⚡ <strong style={{ color: "var(--text)" }}>Livraison</strong> — Automatique dès confirmation du paiement</div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value, color }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
      <span style={{ color: "var(--muted)" }}>{label}</span>
      <span style={{ fontWeight: 500, color: color || "var(--text)" }}>{value}</span>
    </div>
  );
}
