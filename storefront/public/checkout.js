// ─── PRODUCT CATALOG (from freeland_products.txt) ───────────────────────────
const CATALOG = [
  // AI TOOLS
  { id: "claude-pro-1m", cat: "ai", icon: "🤖", name: "Claude AI Pro", variants: [{ dur: "1 Mois", price: 6100 }] },
  { id: "chatgpt-go-1m", cat: "ai", icon: "💬", name: "ChatGPT Go", variants: [{ dur: "1 Mois", price: 2600 }] },
  { id: "replit-core-12m", cat: "ai", icon: "💻", name: "Replit AI Core", variants: [{ dur: "12 Mois", price: 16300 }] },
  { id: "gemini-pro-12m", cat: "ai", icon: "♊", name: "Gemini AI Pro+2TB", variants: [{ dur: "12 Mois", price: 5000 }] },
  { id: "perplexity-pro-1m", cat: "ai", icon: "🔍", name: "Perplexity AI Pro", variants: [{ dur: "1 Mois", price: 9200 }] },
  { id: "elevenlabs-1m", cat: "ai", icon: "🎙️", name: "ElevenLabs Creator 1M", variants: [{ dur: "1 Mois", price: 3000 }] },
  { id: "lovable-1m", cat: "ai", icon: "❤️", name: "Lovable AI 25 Credits", variants: [{ dur: "1 Mois", price: 1400 }] },
  { id: "gamma-plus-1m", cat: "ai", icon: "✨", name: "Gamma AI Plus", variants: [{ dur: "1 Mois", price: 2100 }] },
  { id: "gamma-pro-1m", cat: "ai", icon: "✨", name: "Gamma AI Pro", variants: [{ dur: "1 Mois", price: 3100 }] },
  { id: "gamma-ultra-1m", cat: "ai", icon: "✨", name: "Gamma AI Ultra", variants: [{ dur: "1 Mois", price: 10600 }] },
  { id: "grok-1m", cat: "ai", icon: "🧠", name: "Grok Super Grok", variants: [{ dur: "1 Mois", price: 3500 }] },
  { id: "coursera-12m", cat: "ai", icon: "🎓", name: "Coursera Plus", variants: [{ dur: "12 Mois", price: 7500 }] },
  // ENTERTAINMENT
  { id: "netflix-4k-1m", cat: "entertainment", icon: "🎬", name: "Netflix Gift Card 4K", variants: [{ dur: "1 Mois", price: 3100 }] },
  { id: "snapchat-plus", cat: "entertainment", icon: "👻", name: "Snapchat Plus Cadeau", variants: [{ dur: "3 Mois", price: 2300 }, { dur: "6 Mois", price: 3500 }, { dur: "12 Mois", price: 6200 }] },
  { id: "spotify-ind", cat: "entertainment", icon: "🎵", name: "Spotify Individuel", variants: [{ dur: "1 Mois", price: 2000 }, { dur: "3 Mois", price: 4000 }, { dur: "6 Mois", price: 6200 }, { dur: "12 Mois", price: 10500 }] },
  { id: "spotify-duo", cat: "entertainment", icon: "🎵", name: "Spotify Duo", variants: [{ dur: "1 Mois", price: 2400 }, { dur: "3 Mois", price: 5500 }, { dur: "6 Mois", price: 9000 }, { dur: "12 Mois", price: 14100 }] },
  { id: "spotify-fam", cat: "entertainment", icon: "🎵", name: "Spotify Famille", variants: [{ dur: "1 Mois", price: 2600 }] },
  { id: "apple-one-ind", cat: "entertainment", icon: "🍎", name: "Apple One+ Individuel", variants: [{ dur: "Mensuel", price: 1800 }] },
  { id: "apple-one-fam", cat: "entertainment", icon: "🍎", name: "Apple One+ Famille", variants: [{ dur: "Mensuel", price: 2500 }] },
  { id: "shahid-vip", cat: "entertainment", icon: "🌙", name: "Shahid VIP", variants: [{ dur: "1 Mois", price: 2300 }, { dur: "3 Mois", price: 3900 }, { dur: "12 Mois", price: 9400 }] },
  { id: "prime-video", cat: "entertainment", icon: "📦", name: "Prime Video 4K", variants: [{ dur: "1 Mois", price: 2000 }, { dur: "12 Mois", price: 7000 }] },
  { id: "osn-fhd", cat: "entertainment", icon: "📡", name: "OSN+ FHD", variants: [{ dur: "1 Mois", price: 2100 }, { dur: "12 Mois", price: 12400 }] },
  { id: "osn-4k", cat: "entertainment", icon: "📡", name: "OSN+ 4K", variants: [{ dur: "1 Mois", price: 2400 }, { dur: "12 Mois", price: 15000 }] },
  { id: "starzplay", cat: "entertainment", icon: "⭐", name: "Starzplay Ultimate", variants: [{ dur: "1 Mois", price: 2000 }, { dur: "12 Mois", price: 9500 }] },
  { id: "crunchyroll", cat: "entertainment", icon: "🍙", name: "Crunchyroll Mega Fan", variants: [{ dur: "12 Mois", price: 8000 }] },
  { id: "hitv", cat: "entertainment", icon: "📺", name: "HI TV", variants: [{ dur: "1 Mois", price: 1800 }, { dur: "3 Mois", price: 3400 }, { dur: "12 Mois", price: 8500 }] },
  { id: "youtube-premium", cat: "entertainment", icon: "▶️", name: "YouTube Premium Code", variants: [{ dur: "3 Mois", price: 4000 }, { dur: "12 Mois", price: 7400 }] },
  // SECURITY & SOFTWARE
  { id: "kaspersky", cat: "security", icon: "🛡️", name: "Kaspersky Plus", variants: [{ dur: "12 Mois", price: 5200 }] },
  { id: "avast", cat: "security", icon: "🛡️", name: "Avast Premium", variants: [{ dur: "12 Mois", price: 3800 }] },
  { id: "expressvpn", cat: "security", icon: "🔒", name: "ExpressVPN Pro", variants: [{ dur: "1 Mois", price: 1400 }] },
  { id: "canva-edu", cat: "security", icon: "🎨", name: "Canva EDU", variants: [{ dur: "12 Mois", price: 2600 }] },
  { id: "capcut", cat: "security", icon: "🎞️", name: "CapCut Pro", variants: [{ dur: "1 Mois", price: 2200 }] },
  { id: "adobe", cat: "security", icon: "🅰️", name: "Adobe Creative 1TB", variants: [{ dur: "1 Mois", price: 2500 }] },
  { id: "autodesk", cat: "security", icon: "📐", name: "Autodesk All Apps", variants: [{ dur: "12 Mois", price: 6000 }] },
  { id: "ms-office", cat: "security", icon: "📊", name: "Microsoft Office 365", variants: [{ dur: "Licence", price: 3500 }] },
  { id: "linkedin-career", cat: "security", icon: "💼", name: "LinkedIn Career", variants: [{ dur: "3 Mois", price: 3000 }, { dur: "12 Mois", price: 8000 }] },
  // GAMING
  { id: "discord-trial", cat: "gaming", icon: "🎮", name: "Discord Nitro Trial", variants: [{ dur: "3 Mois", price: 1400 }] },
  { id: "discord-gaming", cat: "gaming", icon: "🎮", name: "Discord Nitro Gaming", variants: [{ dur: "1 Mois", price: 2500 }, { dur: "12 Mois", price: 11500 }] },
  { id: "steam-key", cat: "gaming", icon: "🕹️", name: "Random Steam Key", variants: [{ dur: "Clé unique", price: 1700 }] },
  // IPTV
  { id: "kdmax-iptv", cat: "iptv", icon: "📺", name: "KD MAX IPTV", variants: [{ dur: "1 Mois", price: 1700 }, { dur: "3 Mois", price: 2500 }, { dur: "6 Mois", price: 3500 }, { dur: "12 Mois", price: 6800 }] },
  { id: "king4k-iptv", cat: "iptv", icon: "📺", name: "King 4K IPTV", variants: [{ dur: "1 Mois", price: 1500 }, { dur: "3 Mois", price: 2000 }, { dur: "6 Mois", price: 2600 }, { dur: "12 Mois", price: 4900 }] },
  { id: "iron-iptv", cat: "iptv", icon: "📺", name: "IRON IPTV", variants: [{ dur: "1 Mois", price: 1900 }, { dur: "3 Mois", price: 2300 }, { dur: "6 Mois", price: 2600 }, { dur: "12 Mois", price: 4200 }] },
  { id: "myhd-iptv", cat: "iptv", icon: "📺", name: "MY HD IPTV", variants: [{ dur: "1 Mois", price: 1400 }, { dur: "3 Mois", price: 1700 }, { dur: "6 Mois", price: 2200 }, { dur: "12 Mois", price: 3800 }] },
  { id: "lynx-iptv", cat: "iptv", icon: "📺", name: "Lynx IPTV", variants: [{ dur: "1 Mois", price: 1400 }, { dur: "3 Mois", price: 1800 }, { dur: "6 Mois", price: 2100 }, { dur: "12 Mois", price: 4000 }] },
  { id: "neo4k-iptv", cat: "iptv", icon: "📺", name: "NEO 4K", variants: [{ dur: "1 Mois", price: 1500 }, { dur: "3 Mois", price: 2000 }, { dur: "6 Mois", price: 2700 }, { dur: "12 Mois", price: 4900 }] },
];

const CAT_LABELS = { all: "Tous", ai: "AI Tools", entertainment: "Entertainment", security: "Sécurité & Logiciels", gaming: "Gaming", iptv: "IPTV" };

// ─── STATE ───────────────────────────────────────────────────────────────────
let selectedProduct = null; // { product, variant }
let currentFilter = "all";

// ─── HERO CARDS ──────────────────────────────────────────────────────────────
function renderHeroCards() {
  const featured = [
    CATALOG.find(p => p.id === "claude-pro-1m"),
    CATALOG.find(p => p.id === "netflix-4k-1m"),
    CATALOG.find(p => p.id === "spotify-ind"),
    CATALOG.find(p => p.id === "chatgpt-go-1m"),
  ];
  const container = document.getElementById("heroCards");
  container.innerHTML = featured.map(p => `
    <div class="product-mini-card" onclick="openModal('${p.id}')">
      <div class="pmc-icon">${p.icon}</div>
      <div class="pmc-name">${p.name}</div>
      <div class="pmc-duration">dès ${p.variants[0].dur}</div>
      <div class="pmc-price">${p.variants[0].price.toLocaleString("fr-DZ")} DA</div>
      <div class="pmc-badge">${CAT_LABELS[p.cat]}</div>
    </div>
  `).join("");
}

// ─── PRODUCT GRID ─────────────────────────────────────────────────────────────
function renderGrid(filter = "all") {
  const products = filter === "all" ? CATALOG : CATALOG.filter(p => p.cat === filter);
  const grid = document.getElementById("productGrid");
  grid.innerHTML = products.map(p => `
    <div class="product-card" data-cat="${p.cat}">
      <div class="product-card-header">
        <div class="pc-icon">${p.icon}</div>
        <div>
          <div class="pc-name">${p.name}</div>
          <div class="pc-category">${CAT_LABELS[p.cat]}</div>
        </div>
      </div>
      <div class="product-card-body">
        <div class="pc-variants">
          ${p.variants.slice(0, 3).map((v, i) => `
            <div class="pc-variant" onclick="selectVariant('${p.id}', ${i})">
              <span class="pc-variant-dur">${v.dur}</span>
              <span class="pc-variant-price">${v.price.toLocaleString("fr-DZ")} DA</span>
            </div>
          `).join("")}
          ${p.variants.length > 3 ? `<div class="pc-variant" onclick="openModal('${p.id}')" style="justify-content:center;color:var(--purple);font-size:12px;">+ ${p.variants.length - 3} autres durées</div>` : ""}
        </div>
        <button class="pc-buy-btn" onclick="openModal('${p.id}')">Commander →</button>
      </div>
    </div>
  `).join("");
}

// ─── FILTERS ─────────────────────────────────────────────────────────────────
document.getElementById("catalogFilters").addEventListener("click", e => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  currentFilter = btn.dataset.cat;
  renderGrid(currentFilter);
});

// ─── MODAL ────────────────────────────────────────────────────────────────────
window.openModal = function(productId) {
  const product = CATALOG.find(p => p.id === productId);
  if (!product) return;
  document.getElementById("modalProductName").textContent = `${product.icon} ${product.name}`;
  document.getElementById("modalProductSub").textContent = `Choisissez votre durée — ${CAT_LABELS[product.cat]}`;
  document.getElementById("modalVariants").innerHTML = product.variants.map((v, i) => `
    <div class="pc-variant" style="margin-bottom:8px;" onclick="selectVariantFromModal('${productId}', ${i})">
      <span class="pc-variant-dur">${v.dur}</span>
      <span class="pc-variant-price">${v.price.toLocaleString("fr-DZ")} DA</span>
    </div>
  `).join("");
  document.getElementById("modalOverlay").classList.add("open");
};
document.getElementById("modalClose").onclick = closeModal;
document.getElementById("modalOverlay").onclick = e => { if (e.target === e.currentTarget) closeModal(); };
function closeModal() { document.getElementById("modalOverlay").classList.remove("open"); }

window.selectVariantFromModal = function(productId, variantIndex) {
  selectVariant(productId, variantIndex);
  closeModal();
  document.getElementById("checkout").scrollIntoView({ behavior: "smooth" });
};

// ─── SELECT PRODUCT VARIANT ──────────────────────────────────────────────────
window.selectVariant = function(productId, variantIndex) {
  const product = CATALOG.find(p => p.id === productId);
  if (!product) return;
  const variant = product.variants[variantIndex];
  selectedProduct = { product, variant };
  updateCheckoutUI();
};

function updateCheckoutUI() {
  if (!selectedProduct) return;
  const { product, variant } = selectedProduct;
  const price = variant.price;

  // Summary pane
  document.getElementById("checkoutProductName").textContent = `${product.icon} ${product.name} — ${variant.dur}`;
  document.getElementById("checkoutFeatureList").innerHTML = `
    <div class="summary-feature">Livraison instantanée après paiement</div>
    <div class="summary-feature">Paiement sécurisé CIB / EDAHABIA</div>
    <div class="summary-feature">Support client 7j/7</div>
    <div class="summary-feature">${product.name} — ${variant.dur}</div>
  `;
  document.getElementById("checkoutPriceBlock").innerHTML = `
    <div class="current-price">${price.toLocaleString("fr-DZ")} <small>DA</small></div>
    <div class="discount-badge">✓ Prix final TTC</div>
  `;

  // Form label
  const label = document.getElementById("checkoutSelectedLabel");
  label.textContent = `Produit : ${product.icon} ${product.name} — ${variant.dur} — ${price.toLocaleString("fr-DZ")} DA`;
  label.style.display = "block";

  // Order summary box (will be updated after commission fetch)
  updateOrderSummaryBox(price, null);

  // Enable button
  const btn = document.getElementById("payBtn");
  btn.disabled = false;
  document.getElementById("payBtnText").textContent = `Payer ${price.toLocaleString("fr-DZ")} DA →`;

  // Fetch commission
  fetchCommission(price);
}

async function fetchCommission(amount) {
  try {
    const res = await fetch("/api/checkout/commission", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount })
    });
    if (res.ok) {
      const data = await res.json();
      updateOrderSummaryBox(amount, data.commission || 0, data.total || amount);
    }
  } catch {
    // commission endpoint optional — show base price
  }
}

function updateOrderSummaryBox(price, commission, total) {
  const box = document.getElementById("orderSummaryBox");
  if (!selectedProduct) {
    box.className = "no-product-selected";
    box.innerHTML = "← Sélectionnez d'abord un produit dans le catalogue";
    return;
  }
  box.className = "order-summary-box";
  const totalDisplay = total || price;
  const commissionDisplay = commission != null ? commission : "—";
  box.innerHTML = `
    <div class="oss-row"><span>${selectedProduct.product.name} ${selectedProduct.variant.dur}</span><span>${price.toLocaleString("fr-DZ")} DA</span></div>
    <div class="oss-row"><span>Frais de service</span><span>${commission != null ? commission.toLocaleString("fr-DZ") + " DA" : "—"}</span></div>
    <div class="oss-row total"><span>Total</span><span>${totalDisplay.toLocaleString("fr-DZ")} DA</span></div>
  `;
  // Update button text with real total
  document.getElementById("payBtnText").textContent = `Payer ${totalDisplay.toLocaleString("fr-DZ")} DA →`;
}

// ─── FORM SUBMISSION ─────────────────────────────────────────────────────────
document.getElementById("payBtn").addEventListener("click", async () => {
  const errorEl = document.getElementById("errorMsg");
  errorEl.style.display = "none";

  if (!selectedProduct) {
    showError("Veuillez sélectionner un produit dans le catalogue.");
    return;
  }

  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();

  // Validation
  let hasError = false;
  [document.getElementById("firstName"), document.getElementById("lastName"), document.getElementById("email")].forEach(el => el.classList.remove("error-field"));

  if (!firstName) { document.getElementById("firstName").classList.add("error-field"); hasError = true; }
  if (!lastName) { document.getElementById("lastName").classList.add("error-field"); hasError = true; }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { document.getElementById("email").classList.add("error-field"); hasError = true; }

  if (hasError) { showError("Veuillez remplir tous les champs obligatoires correctement."); return; }

  // Submit
  setLoading(true);
  try {
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_slug: selectedProduct.product.id,
        product_name: selectedProduct.product.name,
        product_duration: selectedProduct.variant.dur,
        product_price: selectedProduct.variant.price,
        firstname: firstName,
        lastname: lastName,
        email,
        phone: phone || undefined,
      })
    });

    const data = await res.json();

    if (!res.ok) {
      showError(data.detail || data.error || "Une erreur est survenue. Veuillez réessayer.");
      setLoading(false);
      return;
    }

    // Store order id and redirect to payment
    if (data.order_id) sessionStorage.setItem("freeland_order_id", data.order_id);
    if (data.payment_url) {
      window.location.href = data.payment_url;
    } else {
      showError("Impossible de récupérer le lien de paiement. Contactez le support.");
      setLoading(false);
    }
  } catch (err) {
    showError("Erreur réseau. Vérifiez votre connexion et réessayez.");
    setLoading(false);
  }
});

function setLoading(loading) {
  const btn = document.getElementById("payBtn");
  const spinner = document.getElementById("paySpinner");
  const text = document.getElementById("payBtnText");
  btn.disabled = loading;
  spinner.style.display = loading ? "block" : "none";
  text.style.display = loading ? "none" : "block";
}

function showError(msg) {
  const el = document.getElementById("errorMsg");
  el.textContent = msg;
  el.style.display = "block";
}

// ─── NAV HAMBURGER ────────────────────────────────────────────────────────────
document.getElementById("hamburger").addEventListener("click", () => {
  document.getElementById("navLinks").classList.toggle("open");
});

// ─── INIT ─────────────────────────────────────────────────────────────────────
renderHeroCards();
renderGrid("all");
