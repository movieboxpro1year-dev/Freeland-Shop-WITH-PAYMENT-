# 🛒 Freeland Shop

> Boutique d'abonnements numériques pour l'Algérie — paiement CIB/EDAHABIA via SATIM

**Stack :** HTML/CSS/JS + Express (storefront) · FastAPI + Motor + MongoDB (API) · React + Vite (admin) · SlickPay/SATIM (paiements)

---

## 🚀 Démarrage rapide

```bash
git clone https://github.com/YOUR_USERNAME/freeland-shop.git
cd freeland-shop
chmod +x setup.sh && ./setup.sh
```

Ensuite éditez `farm-backoffice/backend/.env` avec vos secrets, puis lancez les 3 serveurs (voir `deploy/README.md`).

## 📁 Structure

```
freeland-shop/
├── storefront/          # Front office (Express + HTML/CSS/JS)
├── farm-backoffice/
│   ├── backend/         # FastAPI + Motor + MongoDB
│   └── backoffice/      # React + Vite (admin)
└── deploy/              # Caddy / nginx / gateway.js + README
```

## 🌐 URLs (dev local)

| URL | Service |
|---|---|
| `http://localhost:4000/` | Boutique |
| `http://localhost:4000/admin/` | Administration |
| `http://localhost:4000/api/` | API |

## 💳 Paiement

Intégration SlickPay/SATIM — cartes CIB & EDAHABIA. La clé API réside **uniquement** dans le `.env` backend.

## 📖 Documentation complète

→ [`deploy/README.md`](deploy/README.md)
