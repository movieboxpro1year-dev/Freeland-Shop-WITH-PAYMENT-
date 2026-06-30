#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Freeland Shop — Local dev setup
# Run: chmod +x setup.sh && ./setup.sh
# ─────────────────────────────────────────────────────────────────────────────
set -e

BOLD="\033[1m"
GREEN="\033[32m"
CYAN="\033[36m"
YELLOW="\033[33m"
RESET="\033[0m"

echo -e "${BOLD}${CYAN}"
echo "  ███████ ██████  ███████ ███████ ██       █████  ███    ██ ██████  "
echo "  ██      ██   ██ ██      ██      ██      ██   ██ ████   ██ ██   ██ "
echo "  █████   ██████  █████   █████   ██      ███████ ██ ██  ██ ██   ██ "
echo "  ██      ██   ██ ██      ██      ██      ██   ██ ██  ██ ██ ██   ██ "
echo "  ██      ██   ██ ███████ ███████ ███████ ██   ██ ██   ████ ██████  "
echo "                                                                      "
echo "  SHOP — Local Dev Setup"
echo -e "${RESET}"

# 1. Backend .env
if [ ! -f farm-backoffice/backend/.env ]; then
  echo -e "${YELLOW}Creating backend .env from example...${RESET}"
  cp farm-backoffice/backend/.env.example farm-backoffice/backend/.env
  echo -e "${GREEN}✓ Created farm-backoffice/backend/.env${RESET}"
  echo -e "${YELLOW}  → Edit it and add your SLICKPAY_KEY and other secrets${RESET}"
else
  echo -e "${GREEN}✓ Backend .env already exists${RESET}"
fi

# 2. Storefront .env
if [ ! -f storefront/.env ]; then
  cp storefront/.env.example storefront/.env
  echo -e "${GREEN}✓ Created storefront/.env${RESET}"
fi

# 3. Install Node deps (storefront)
echo -e "\n${BOLD}Installing storefront dependencies...${RESET}"
cd storefront && npm install && cd ..
echo -e "${GREEN}✓ Storefront deps installed${RESET}"

# 4. Install Node deps (backoffice)
echo -e "\n${BOLD}Installing backoffice dependencies...${RESET}"
cd farm-backoffice/backoffice && npm install && cd ../..
echo -e "${GREEN}✓ Backoffice deps installed${RESET}"

# 5. Python venv + deps
echo -e "\n${BOLD}Setting up Python virtualenv...${RESET}"
cd farm-backoffice/backend
if [ ! -d ".venv" ]; then
  python3 -m venv .venv
fi
source .venv/bin/activate
pip install -q --upgrade pip
pip install -q -r requirements.txt
cd ../..
echo -e "${GREEN}✓ Python deps installed${RESET}"

echo -e "\n${BOLD}${GREEN}═══════════════════════════════════════${RESET}"
echo -e "${BOLD}Setup complete! Start the dev environment:${RESET}"
echo ""
echo -e "  ${CYAN}Terminal 1 — Backend:${RESET}"
echo "    cd farm-backoffice/backend"
echo "    source .venv/bin/activate"
echo "    uvicorn app.main:app --reload --port 8000"
echo ""
echo -e "  ${CYAN}Terminal 2 — Admin:${RESET}"
echo "    cd farm-backoffice/backoffice"
echo "    npm run dev"
echo ""
echo -e "  ${CYAN}Terminal 3 — Storefront:${RESET}"
echo "    cd storefront"
echo "    npm start"
echo ""
echo -e "  ${CYAN}Terminal 4 — Gateway (optional, all on one port):${RESET}"
echo "    node deploy/gateway.js"
echo "    → http://localhost:4000"
echo ""
echo -e "${YELLOW}⚠️  Don't forget to edit farm-backoffice/backend/.env with your secrets!${RESET}"
echo -e "${BOLD}${GREEN}═══════════════════════════════════════${RESET}"
