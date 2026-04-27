const PRODUCTS = [
  {
    id: "pulse-x",
    name: "Casque Pulse X",
    category: "audio",
    price: 89,
    rating: 4.8,
    stock: 24,
    image:
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
    description: "Audio spatial, ANC, autonomie 34h."
  },
  {
    id: "nova-watch-3",
    name: "Nova Watch 3",
    category: "wearable",
    price: 159,
    rating: 4.9,
    stock: 16,
    image:
      "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=800&q=80",
    description: "Suivi sante, GPS dual-band, paiement NFC."
  },
  {
    id: "vision-air",
    name: "Vision Air",
    category: "wearable",
    price: 249,
    rating: 4.7,
    stock: 9,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    description: "Lunettes AR legeres pour productivite mobile."
  },
  {
    id: "nova-pad",
    name: "Nova Pad Pro",
    category: "gaming",
    price: 299,
    rating: 4.9,
    stock: 11,
    image:
      "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=800&q=80",
    description: "Tablette gaming 144Hz avec refroidissement actif."
  },
  {
    id: "sonic-mic",
    name: "Sonic Mic S",
    category: "audio",
    price: 69,
    rating: 4.6,
    stock: 31,
    image:
      "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80",
    description: "Micro streaming cardioide, USB-C plug and play."
  },
  {
    id: "nova-key",
    name: "Nova Keyboard G5",
    category: "gaming",
    price: 119,
    rating: 4.8,
    stock: 20,
    image:
      "https://images.unsplash.com/photo-1518773553398-650c184e0bb3?auto=format&fit=crop&w=800&q=80",
    description: "Clavier mecanique RGB switches silencieux."
  }
];

const STORAGE_KEYS = {
  cart: "nova_cart",
  wishlist: "nova_wishlist",
  memory: "nova_ai_memory",
  theme: "nova_theme",
  profile: "nova_profile"
};

const state = {
  cart: JSON.parse(localStorage.getItem(STORAGE_KEYS.cart) || "[]"),
  wishlist: JSON.parse(localStorage.getItem(STORAGE_KEYS.wishlist) || "[]"),
  memory: JSON.parse(localStorage.getItem(STORAGE_KEYS.memory) || "[]"),
  profile: JSON.parse(localStorage.getItem(STORAGE_KEYS.profile) || "{}"),
  activeFilter: "all",
  search: "",
  sort: "recommended",
  theme: localStorage.getItem(STORAGE_KEYS.theme) || "aurora"
};

const revealItems = document.querySelectorAll(".reveal");
const productGrid = document.getElementById("product-grid");
const cartBtn = document.getElementById("cart-btn");
const wishlistBtn = document.getElementById("wishlist-btn");
const filterButtons = document.querySelectorAll(".filter-btn");
const openChatHero = document.getElementById("open-chat-hero");
const themeSelect = document.getElementById("theme-select");
const productSearch = document.getElementById("product-search");
const sortProducts = document.getElementById("sort-products");
const catalogSummary = document.getElementById("catalog-summary");
const scrollProgress = document.getElementById("scroll-progress");
const backToTop = document.getElementById("back-to-top");
const parallaxLayers = document.querySelectorAll(".parallax-layer");

const chatToggle = document.getElementById("chat-toggle");
const chatClose = document.getElementById("chat-close");
const chatWidget = document.getElementById("chat-widget");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");
const aiMode = document.getElementById("ai-mode");
const chatStatus = document.getElementById("chat-status");
const chips = document.querySelectorAll(".chip");
const voiceToggle = document.getElementById("voice-toggle");
const voiceOutput = document.getElementById("voice-output");

const cartDrawer = document.getElementById("cart-drawer");
const cartClose = document.getElementById("cart-close");
const cartItems = document.getElementById("cart-items");
const subtotalEl = document.getElementById("subtotal");
const shippingEl = document.getElementById("shipping");
const totalEl = document.getElementById("total");
const assistOrderBtn = document.getElementById("assist-order");
const checkoutForm = document.getElementById("checkout-form");
const customerName = document.getElementById("customer-name");
const customerEmail = document.getElementById("customer-email");
const customerAddress = document.getElementById("customer-address");
const customerCity = document.getElementById("customer-city");
const deliverySpeed = document.getElementById("delivery-speed");
const paymentMethod = document.getElementById("payment-method");
const smartPicksGrid = document.getElementById("smart-picks-grid");
const refreshPicksBtn = document.getElementById("refresh-picks");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  },
  { threshold: 0.12 }
);
revealItems.forEach((item) => observer.observe(item));

let isBackendOnline = false;
let isListening = false;
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;
if (recognition) {
  recognition.lang = "fr-FR";
  recognition.continuous = false;
  recognition.interimResults = false;
}

const applyTheme = (theme) => {
  document.body.dataset.theme = theme;
  state.theme = theme;
  localStorage.setItem(STORAGE_KEYS.theme, theme);
};

const persist = () => {
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(state.cart));
  localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(state.wishlist));
  localStorage.setItem(STORAGE_KEYS.memory, JSON.stringify(state.memory.slice(-14)));
  localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(state.profile));
};

const getProduct = (id) => PRODUCTS.find((item) => item.id === id);
const getCartCount = () => state.cart.reduce((sum, item) => sum + item.quantity, 0);
const getWishlistCount = () => state.wishlist.length;
const getSubTotal = () =>
  state.cart.reduce((sum, item) => {
    const product = getProduct(item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
const getShipping = () => {
  if (state.cart.length === 0) return 0;
  return deliverySpeed.value === "express" ? 18 : 7;
};
const getTotal = () => getSubTotal() + getShipping();
const normalizeText = (text) =>
  (text || "")
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const addMessage = (content, role) => {
  const bubble = document.createElement("div");
  bubble.className = `msg ${role}`;
  bubble.textContent = content;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
};

const speakReply = (text) => {
  if (!voiceOutput?.checked) return;
  if (!("speechSynthesis" in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "fr-FR";
  utterance.rate = 1;
  utterance.pitch = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
};

const localFallbackReply = (message) => {
  const text = message.toLowerCase();
  const budgetMatch = text.match(/(\d{2,5})/);
  const budget = budgetMatch ? Number(budgetMatch[1]) : null;
  const byBudget = budget
    ? PRODUCTS.filter((p) => p.price <= budget).sort((a, b) => b.rating - a.rating)
    : PRODUCTS.slice().sort((a, b) => b.rating - a.rating);
  const top = byBudget[0] || PRODUCTS[0];
  const alt = byBudget[1] || PRODUCTS[1];

  if (/commande|checkout|payer|panier/.test(text)) {
    return `Je continue avec ton contexte local: panier ${getCartCount()} article(s), total ${getTotal()} EUR. Je te recommande de confirmer l'adresse puis de valider ${deliverySpeed.value} pour finaliser rapidement.`;
  }
  if (/compare|versus|difference/.test(text)) {
    return `Comparaison rapide: ${top.name} est le meilleur compromis global, et ${alt.name} est l'alternative premium.`;
  }
  if (/livraison|retour|garantie/.test(text)) {
    return "Livraison standard ou express, retours sous 14 jours et assistance avant/apres commande.";
  }

  return `Je reste operationnelle en mode local intelligent. Reco immediate: ${top.name} (${top.price} EUR). Alternative: ${alt.name}.`;
};

const updateCartUi = () => {
  cartBtn.textContent = `Panier (${getCartCount()})`;
  wishlistBtn.textContent = `Favoris (${getWishlistCount()})`;
  subtotalEl.textContent = `${getSubTotal()} EUR`;
  shippingEl.textContent = `${getShipping()} EUR`;
  totalEl.textContent = `${getTotal()} EUR`;
};

const renderCart = () => {
  if (state.cart.length === 0) {
    cartItems.innerHTML = '<p class="muted-text">Ton panier est vide pour le moment.</p>';
    updateCartUi();
    return;
  }

  cartItems.innerHTML = state.cart
    .map((item) => {
      const product = getProduct(item.productId);
      if (!product) return "";
      return `
      <article class="cart-item">
        <div>
          <h4>${product.name}</h4>
          <p>${product.price} EUR</p>
        </div>
        <div class="qty-control">
          <button data-qty="${product.id}" data-op="minus">-</button>
          <span>${item.quantity}</span>
          <button data-qty="${product.id}" data-op="plus">+</button>
        </div>
        <button class="remove-item" data-remove="${product.id}">Retirer</button>
      </article>
    `;
    })
    .join("");
  updateCartUi();
};

const renderProducts = () => {
  let filtered =
    state.activeFilter === "all"
      ? PRODUCTS.slice()
      : PRODUCTS.filter((item) => item.category === state.activeFilter);

  const query = normalizeText(state.search.trim());
  if (query) {
    filtered = filtered.filter(
      (item) =>
        normalizeText(item.name).includes(query) ||
        normalizeText(item.description).includes(query)
    );
  }

  const recommendedScore = (item) => {
    const profileCategoryBoost =
      state.profile.preferredCategory && state.profile.preferredCategory === item.category
        ? 30
        : 0;
    const wishlistBoost = state.wishlist.includes(item.id) ? 16 : 0;
    const stockSignal = Math.min(item.stock, 25);
    return item.rating * 100 + profileCategoryBoost + wishlistBoost + stockSignal;
  };

  const relevanceScore = (item) => {
    if (!query) return recommendedScore(item);
    const name = normalizeText(item.name);
    const description = normalizeText(item.description);
    let score = 0;
    if (name === query) score += 160;
    if (name.startsWith(query)) score += 90;
    if (name.includes(query)) score += 60;
    if (description.includes(query)) score += 30;
    score += recommendedScore(item) * 0.08;
    return score;
  };

  if (state.sort === "recommended") {
    filtered.sort((a, b) => recommendedScore(b) - recommendedScore(a));
  }
  if (state.sort === "relevance") {
    filtered.sort((a, b) => relevanceScore(b) - relevanceScore(a));
  }
  if (state.sort === "price-asc") {
    filtered.sort((a, b) => a.price - b.price || b.rating - a.rating);
  }
  if (state.sort === "price-desc") {
    filtered.sort((a, b) => b.price - a.price || b.rating - a.rating);
  }
  if (state.sort === "rating") {
    filtered.sort((a, b) => b.rating - a.rating || a.price - b.price);
  }
  if (state.sort === "name-asc") {
    filtered.sort((a, b) => a.name.localeCompare(b.name, "fr"));
  }

  const sortLabelMap = {
    recommended: "Recommande Nova",
    relevance: "Pertinence",
    "price-asc": "Prix croissant",
    "price-desc": "Prix decroissant",
    rating: "Meilleure note",
    "name-asc": "Nom A -> Z"
  };
  catalogSummary.textContent = `${filtered.length} resultat(s) - tri: ${sortLabelMap[state.sort] || "Recommande Nova"}`;

  if (filtered.length === 0) {
    productGrid.innerHTML =
      '<article class="pick-card glass"><h4>Aucun resultat</h4><p>Essaie un autre mot-cle ou un autre tri.</p></article>';
    return;
  }

  productGrid.innerHTML = filtered
    .map(
      (product) => `
    <article class="product-card reveal visible">
      <img src="${product.image}" alt="${product.name}" />
      <h3>${product.name}</h3>
      <p>${product.description}</p>
      <div class="product-meta">
        <span>Stock: ${product.stock}</span>
        <span>Note: ${product.rating}/5</span>
      </div>
      <div class="row">
        <strong>${product.price} EUR</strong>
        <div class="row-actions">
          <button class="mini-btn" data-add="${product.id}">Ajouter</button>
          <button class="mini-btn wish-btn ${state.wishlist.includes(product.id) ? "active" : ""}" data-wish="${product.id}">
            ${state.wishlist.includes(product.id) ? "Aime" : "Favori"}
          </button>
        </div>
      </div>
    </article>`
    )
    .join("");
};

const renderSmartPicks = () => {
  const preferredCategory = state.profile.preferredCategory;
  const source = preferredCategory
    ? PRODUCTS.filter((p) => p.category === preferredCategory)
    : PRODUCTS;
  const sorted = source
    .slice()
    .sort((a, b) => b.rating - a.rating || a.price - b.price)
    .slice(0, 3);

  smartPicksGrid.innerHTML = sorted
    .map(
      (product) => `
    <article class="pick-card glass">
      <h4>${product.name}</h4>
      <p>${product.description}</p>
      <div class="pick-foot">
        <strong>${product.price} EUR</strong>
        <button class="mini-btn" data-add="${product.id}">Ajouter</button>
      </div>
    </article>
  `
    )
    .join("");
};

const updateBackendStatus = (online, reason = "") => {
  isBackendOnline = online;
  if (online) {
    chatStatus.textContent =
      aiMode.value === "gpt"
        ? "Mode Turbo GPT actif (humanoide complet)"
        : "Mode Nova Simule+ actif (humanoide local)";
  } else {
    chatStatus.textContent = `Mode local resilient actif${reason ? ` - ${reason}` : ""}`;
  }
};

const checkBackendHealth = async () => {
  try {
    const response = await fetch("/api/health");
    if (!response.ok) throw new Error("health-check");
    updateBackendStatus(true);
  } catch (_error) {
    updateBackendStatus(false, "serveur indisponible");
  }
};

const setListeningUi = (listening) => {
  isListening = listening;
  if (!voiceToggle) return;
  voiceToggle.textContent = listening ? "Micro actif..." : "Activer micro";
  voiceToggle.classList.toggle("voice-active", listening);
};

const startVoiceRecognition = () => {
  if (!recognition) {
    addMessage("La reconnaissance vocale n'est pas supportee sur ce navigateur.", "system");
    return;
  }
  try {
    recognition.start();
    setListeningUi(true);
  } catch (_error) {
    setListeningUi(false);
  }
};

const stopVoiceRecognition = () => {
  if (!recognition) return;
  recognition.stop();
  setListeningUi(false);
};

const addToCart = (productId) => {
  const existing = state.cart.find((item) => item.productId === productId);
  if (existing) existing.quantity += 1;
  else state.cart.push({ productId, quantity: 1 });
  persist();
  renderCart();
  addMessage("Je viens d'ajouter ce produit. On optimise ton panier maintenant ?", "system");
};

const toggleWishlist = (productId) => {
  if (state.wishlist.includes(productId)) {
    state.wishlist = state.wishlist.filter((id) => id !== productId);
    addMessage("Retire des favoris.", "system");
  } else {
    state.wishlist.push(productId);
    addMessage("Ajoute aux favoris.", "system");
  }
  persist();
  updateCartUi();
  renderProducts();
};

const adjustQuantity = (productId, operation) => {
  const line = state.cart.find((item) => item.productId === productId);
  if (!line) return;
  if (operation === "plus") line.quantity += 1;
  if (operation === "minus") line.quantity -= 1;
  state.cart = state.cart.filter((item) => item.quantity > 0);
  persist();
  renderCart();
};

const removeItem = (productId) => {
  state.cart = state.cart.filter((item) => item.productId !== productId);
  persist();
  renderCart();
};

const requestNovaReply = async (message) => {
  if (!isBackendOnline) {
    return {
      reply: localFallbackReply(message),
      source: "local-fallback",
      suggestedActions: ["Demarrer le serveur npm start", "Continuer en mode local intelligent"]
    };
  }

  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      mode: aiMode.value,
      memory: state.memory.slice(-8),
      profile: state.profile,
      cartSummary: {
        count: getCartCount(),
        total: getTotal(),
        delivery: deliverySpeed.value,
        items: state.cart.map((item) => {
          const product = getProduct(item.productId);
          return {
            name: product?.name || "Produit",
            quantity: item.quantity,
            unitPrice: product?.price || 0
          };
        })
      },
      products: PRODUCTS.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        price: p.price,
        rating: p.rating,
        stock: p.stock
      }))
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Erreur serveur.");
  return data;
};

const typingPhrases = [
  "Nova AI t'ecoute et comprend ton besoin...",
  "Nova AI personnalise une reponse premium...",
  "Nova AI prepare un conseil sur mesure..."
];
const getTypingPhrase = () =>
  typingPhrases[Math.floor(Math.random() * typingPhrases.length)];

const updateParallax = () => {
  const scrollY = window.scrollY;
  parallaxLayers.forEach((layer) => {
    const depth = Number(layer.getAttribute("data-depth") || 8);
    const move = Math.min(18, (scrollY / 900) * depth);
    layer.style.transform = `translateY(${move}px)`;
  });
};

document.addEventListener("mousemove", (event) => {
  const x = (event.clientX / window.innerWidth) * 100;
  const y = (event.clientY / window.innerHeight) * 100;
  document.documentElement.style.setProperty("--mouse-x", `${x}%`);
  document.documentElement.style.setProperty("--mouse-y", `${y}%`);
});

document.addEventListener("scroll", () => {
  const height = document.documentElement.scrollHeight - window.innerHeight;
  const progress = height > 0 ? (window.scrollY / height) * 100 : 0;
  scrollProgress.style.width = `${progress}%`;
  backToTop.classList.toggle("hidden", window.scrollY < 380);
  updateParallax();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && document.activeElement !== productSearch) {
    event.preventDefault();
    productSearch.focus();
  }
});

themeSelect.addEventListener("change", () => applyTheme(themeSelect.value));
sortProducts.addEventListener("change", () => {
  state.sort = sortProducts.value;
  renderProducts();
});
productSearch.addEventListener("input", () => {
  state.search = productSearch.value;
  renderProducts();
});

chatToggle.addEventListener("click", () => chatWidget.classList.toggle("hidden"));
chatClose.addEventListener("click", () => chatWidget.classList.add("hidden"));
openChatHero.addEventListener("click", () => {
  chatWidget.classList.remove("hidden");
  chatInput.focus();
});

cartBtn.addEventListener("click", () => {
  cartDrawer.classList.remove("hidden");
  renderCart();
});
wishlistBtn.addEventListener("click", () => {
  const names = state.wishlist
    .map((id) => getProduct(id)?.name)
    .filter(Boolean)
    .join(", ");
  addMessage(
    names
      ? `Tes favoris: ${names}.`
      : "Tu n'as pas encore de favoris. Clique sur Favori dans les cartes produits.",
    "system"
  );
  chatWidget.classList.remove("hidden");
});
cartClose.addEventListener("click", () => cartDrawer.classList.add("hidden"));

assistOrderBtn.addEventListener("click", () => {
  chatWidget.classList.remove("hidden");
  const orderPrompt = `Aide-moi a finaliser ma commande. Panier ${getCartCount()} article(s), total ${getTotal()} EUR, livraison ${deliverySpeed.value}.`;
  chatInput.value = orderPrompt;
  chatInput.focus();
});

refreshPicksBtn.addEventListener("click", () => {
  renderSmartPicks();
  addMessage("Suggestions Nova rafraichies selon ton profil actuel.", "system");
});

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chatInput.value = chip.getAttribute("data-quick") || "";
    chatInput.focus();
  });
});

aiMode.addEventListener("change", () => {
  chatStatus.textContent =
    aiMode.value === "gpt"
      ? "Mode Turbo GPT actif (humanoide complet)"
      : "Mode Nova Simule+ actif (humanoide local)";
});

if (recognition) {
  recognition.addEventListener("result", (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript?.trim();
    if (!transcript) return;
    chatInput.value = transcript;
    chatForm.requestSubmit();
  });
  recognition.addEventListener("end", () => setListeningUi(false));
  recognition.addEventListener("error", () => {
    setListeningUi(false);
    addMessage("Le micro a rencontre une erreur. Reessaie ou ecris ton message.", "system");
  });
}

voiceToggle?.addEventListener("click", () => {
  if (isListening) stopVoiceRecognition();
  else startVoiceRecognition();
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((x) => x.classList.remove("active"));
    btn.classList.add("active");
    state.activeFilter = btn.dataset.filter || "all";
    renderProducts();
  });
});

productGrid.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const productId = target.getAttribute("data-add");
  const wishId = target.getAttribute("data-wish");
  if (productId) addToCart(productId);
  if (wishId) toggleWishlist(wishId);
});

cartItems.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const operation = target.getAttribute("data-op");
  const qtyId = target.getAttribute("data-qty");
  const removeId = target.getAttribute("data-remove");
  if (operation && qtyId) adjustQuantity(qtyId, operation);
  if (removeId) removeItem(removeId);
});

deliverySpeed.addEventListener("change", () => updateCartUi());

checkoutForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (state.cart.length === 0) {
    addMessage("Ton panier est vide, ajoute au moins un produit avant checkout.", "system");
    return;
  }
  const recap = `Commande prete pour ${customerName.value}, livraison ${deliverySpeed.value}, paiement ${paymentMethod.value}, total ${getTotal()} EUR.`;
  addMessage(recap, "system");
  chatWidget.classList.remove("hidden");
  chatInput.value = `Valide ma commande: ${recap} Adresse: ${customerAddress.value}, ${customerCity.value}.`;
  state.profile.name = customerName.value.trim() || state.profile.name;
  state.profile.email = customerEmail.value.trim() || state.profile.email;
  persist();
});

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = chatInput.value.trim();
  if (!message) return;

  addMessage(message, "user");
  chatInput.value = "";
  addMessage(getTypingPhrase(), "bot");
  const thinkingBubble = chatMessages.lastElementChild;

  try {
    const result = await requestNovaReply(message);
    thinkingBubble.textContent = result.reply || "Je n'ai pas pu repondre.";
    speakReply(thinkingBubble.textContent);
    state.profile = { ...state.profile, ...(result.profileUpdates || {}) };
    if (result.source) {
      chatStatus.textContent =
        result.source === "gpt"
          ? "Mode Turbo GPT actif (humanoide complet)"
          : result.source === "local-fallback"
            ? "Mode local resilient actif"
            : "Mode Nova Simule+ en intelligence contextuelle";
    }
    if (Array.isArray(result.suggestedActions) && result.suggestedActions.length > 0) {
      addMessage(`Actions conseillees: ${result.suggestedActions.join(" | ")}`, "system");
    }
    state.memory.push({ role: "user", content: message });
    state.memory.push({ role: "assistant", content: thinkingBubble.textContent });
    persist();
    renderSmartPicks();
  } catch (error) {
    updateBackendStatus(false, "reprise locale");
    thinkingBubble.textContent = localFallbackReply(message);
    speakReply(thinkingBubble.textContent);
    addMessage(`Repli intelligent active: ${error.message}`, "system");
  }
});

themeSelect.value = state.theme;
sortProducts.value = state.sort;
applyTheme(state.theme);
aiMode.value = "simulate";
chatStatus.textContent = "Mode Nova Simule+ actif (humanoide local)";
checkBackendHealth();
setInterval(checkBackendHealth, 20000);
renderProducts();
renderCart();
renderSmartPicks();
updateParallax();
