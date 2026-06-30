# Freeland Shop — Guide de déploiement

Stack : **HTML/CSS/JS + Express** (storefront) · **FastAPI + Motor + MongoDB** (API) · **React + Vite** (admin) · **SlickPay/SATIM** (paiements)

---

## Structure du projet

```
freeland-shop/
├── storefront/          # Front office (Express + HTML/CSS/JS)
│   ├── server.js        # Express proxy server
│   ├── public/
│   │   ├── index.html   # Landing page + catalogue
│   │   ├── checkout.js  # Catalogue produits + logique checkout
│   │   └── payment-return.html  # Page de retour paiement
│   └── .env.example
│
├── farm-backoffice/
│   ├── backend/         # FastAPI + Motor + MongoDB
│   │   ├── app/
│   │   │   ├── main.py         # App factory + lifespan
│   │   │   ├── config.py       # Pydantic settings
│   │   │   ├── db.py           # Motor client
│   │   │   ├── security.py     # JWT + bcrypt
│   │   │   ├── models.py       # Pydantic models
│   │   │   ├── serializers.py  # ObjectId helpers
│   │   │   ├── seed.py         # Admin + produit par défaut
│   │   │   ├── slickpay.py     # Client API SlickPay
│   │   │   ├── delivery.py     # Livraison automatique
│   │   │   └── routers/
│   │   │       ├── auth.py
│   │   │       ├── checkout.py  # /api/checkout, /api/webhooks, /api/download
│   │   │       ├── orders.py
│   │   │       ├── product.py
│   │   │       ├── dashboard.py
│   │   │       └── settings_router.py
│   │   ├── requirements.txt
│   │   └── .env.example
│   │
│   └── backoffice/      # React + Vite admin
│       ├── src/
│       │   ├── App.jsx
│       │   ├── auth.jsx
│       │   ├── api.js
│       │   ├── Layout.jsx
│       │   ├── components/common.jsx
│       │   └── pages/
│       │       ├── Login.jsx
│       │       ├── Dashboard.jsx
│       │       ├── Orders.jsx
│       │       ├── Product.jsx
│       │       └── Settings.jsx
│       ├── vite.config.js
│       └── package.json
│
└── deploy/
    ├── Caddyfile        # Reverse proxy (recommandé, auto-HTTPS)
    ├── nginx.conf       # Alternative nginx
    ├── gateway.js       # Proxy local dev (Node, zéro dépendance)
    └── README.md        # Ce fichier
```

---

## Contrat d'API partagé

| Endpoint | Méthode | Description |
|---|---|---|
| `/api/public/products/{slug}` | GET | Infos produit publiques |
| `/api/checkout` | POST | Créer commande + facture SlickPay |
| `/api/checkout/status/{order_id}` | GET | Statut paiement + lien livraison |
| `/api/checkout/commission` | POST | Calculer commission SlickPay |
| `/api/webhooks/slickpay` | POST | Webhook confirmation paiement |
| `/api/download/{token}` | GET | Téléchargement sécurisé |
| `/api/auth/login` | POST | Connexion admin |
| `/api/dashboard/overview` | GET | KPIs et statistiques |
| `/api/orders` | GET | Liste des commandes |
| `/api/product` | GET/PUT | Produit (admin) |
| `/api/settings` | GET | Paramètres boutique |
| `/api/settings/slickpay/health` | GET | Test connexion SlickPay |

---

## 🖥️ Développement local (3 apps + gateway)

### 1. MongoDB
```bash
# macOS
brew install mongodb-community && brew services start mongodb-community

# Ubuntu
sudo systemctl start mongod
```

### 2. Backend FastAPI
```bash
cd farm-backoffice/backend
cp .env.example .env
# Éditez .env : SLICKPAY_KEY, STOREFRONT_RETURN_URL, etc.
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Admin React (Vite)
```bash
cd farm-backoffice/backoffice
npm install
VITE_PROXY_TARGET=http://localhost:8000 npm run dev
# → http://localhost:5173/admin/
```

### 4. Storefront Express
```bash
cd storefront
npm install
cp .env.example .env
# FARM_API_URL=http://localhost:8000
npm start
# → http://localhost:3000
```

### 5. Gateway (tout sur un port)
```bash
cd deploy
node gateway.js
# → http://localhost:4000  (storefront)
# → http://localhost:4000/admin/  (admin)
# → http://localhost:4000/api/*  (backend)
```

---

## 🚀 Production (Caddy — recommandé)

### Prérequis
- Serveur Ubuntu 22+
- Domaine pointant vers votre IP
- Caddy installé : `apt install caddy`
- MongoDB : `apt install mongodb`

### Variables d'environnement backend (`.env` de production)
```env
MONGO_URI=mongodb://localhost:27017
MONGO_DB=freeland_shop
ADMIN_EMAIL=admin@votredomaine.com
ADMIN_PASSWORD=MotDePasseTresSolide
JWT_SECRET=cle-jwt-tres-longue-et-aleatoire
SLICKPAY_KEY=42884|NrX4jqqYohhxPgStljIaRqkAuAgZBe9k8ltVrli0
SLICKPAY_ENV=production
SLICKPAY_WEBHOOK_SIGNATURE=votre-secret-webhook
PUBLIC_API_URL=https://votredomaine.com
STOREFRONT_RETURN_URL=https://votredomaine.com/payment-return.html
CORS_ORIGINS=https://votredomaine.com
```

### Déploiement

```bash
# 1. Cloner le projet
git clone <repo> /opt/freeland-shop
cd /opt/freeland-shop

# 2. Build admin
cd farm-backoffice/backoffice
npm install && npm run build
mkdir -p /var/www/freeland/admin
cp -r dist/* /var/www/freeland/admin/

# 3. Storefront (fichiers statiques)
mkdir -p /var/www/freeland/store
cp -r storefront/public/* /var/www/freeland/store/

# 4. Backend
cd /opt/freeland-shop/farm-backoffice/backend
pip install -r requirements.txt
# Créer le service systemd :
cat > /etc/systemd/system/freeland-api.service << 'EOF'
[Unit]
Description=Freeland Shop FastAPI
After=network.target mongod.service

[Service]
User=www-data
WorkingDirectory=/opt/freeland-shop/farm-backoffice/backend
EnvironmentFile=/opt/freeland-shop/farm-backoffice/backend/.env
ExecStart=/usr/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
EOF
systemctl enable freeland-api && systemctl start freeland-api

# 5. Caddy
cp /opt/freeland-shop/deploy/Caddyfile /etc/caddy/Caddyfile
# Éditez Caddyfile : remplacez yourdomain.com par votre domaine
systemctl reload caddy
```

### Résultat
| URL | Service |
|---|---|
| `https://votredomaine.com/` | Boutique storefront |
| `https://votredomaine.com/admin/` | Administration |
| `https://votredomaine.com/api/*` | API FastAPI |

---

## 🔑 Clé SlickPay

La clé SlickPay **ne doit jamais** être exposée côté client (HTML/JS).
Elle réside uniquement dans le `.env` du backend.

```
SLICKPAY_KEY=42884|NrX4jqqYohhxPgStljIaRqkAuAgZBe9k8ltVrli0
SLICKPAY_ENV=production  # ou "sandbox" pour les tests
```

Pour vérifier que la clé fonctionne : **Admin → Paramètres → Vérifier la connexion**.

---

## 💳 Flux de paiement

```
Client choisit produit → POST /api/checkout
  → Crée commande "pending" en DB
  → Crée facture SlickPay
  → Redirige vers page SATIM (CIB/EDAHABIA)
    → Client paie
    → SATIM redirige vers /payment-return.html?order=<id>
      → Poll GET /api/checkout/status/<id>
        → Si completed=1 → Livraison automatique
        → Webhook SlickPay aussi déclenche la livraison
```

---

## 📦 Livraison automatique

Configurable par produit dans l'admin (onglet **Produit**) :

| Type | Description |
|---|---|
| `redirect` | Redirige vers une URL (lien Google Drive, etc.) |
| `file_url` | URL directe vers un fichier |
| `license_key` | Distribue une clé depuis un pool prédéfini |

La livraison déclenche aussi l'envoi d'un email (stub actif — connectez SMTP ou SendGrid dans `delivery.py`).

---

## 🔒 Sécurité

- Clé SlickPay côté backend uniquement
- JWT pour l'authentification admin (72h par défaut)
- Tokens de téléchargement aléatoires (`secrets.token_urlsafe`)
- Signature webhook pour vérifier l'authenticité des notifications SlickPay
- CORS restreint aux origines configurées
