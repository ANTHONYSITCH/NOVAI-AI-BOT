import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("."));

const apiKey = process.env.OPENAI_API_KEY;
const client = apiKey ? new OpenAI({ apiKey }) : null;
const replyCache = new Map();

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    mode: client ? "gpt+simulate" : "simulate-only"
  });
});

const hasKeyword = (text, terms) => terms.some((term) => text.includes(term));

const parseBudget = (text) => {
  const under = text.match(/(?:moins de|max|budget)\s*(\d{2,5})/i);
  const around = text.match(/(\d{2,5})\s*(?:eur|euro)/i);
  if (under) return Number(under[1]);
  if (around) return Number(around[1]);
  return null;
};

const detectCategory = (text) => {
  if (hasKeyword(text, ["casque", "audio", "micro", "son"])) return "audio";
  if (hasKeyword(text, ["watch", "montre", "wearable", "lunettes", "sante"])) {
    return "wearable";
  }
  if (hasKeyword(text, ["gaming", "jeu", "stream", "clavier", "setup"])) {
    return "gaming";
  }
  return null;
};

const intentFromText = (text) => {
  if (hasKeyword(text, ["compare", "versus", "difference"])) return "comparison";
  if (hasKeyword(text, ["livraison", "retour", "garantie", "paiement"])) {
    return "policy";
  }
  if (hasKeyword(text, ["optimise", "panier", "commande", "checkout"])) return "cart";
  if (hasKeyword(text, ["humeur", "stress", "urgent", "conseille-moi"])) return "empathy";
  if (hasKeyword(text, ["recommande", "conseille", "cherche", "trouve"])) {
    return "recommendation";
  }
  return "generic";
};

const detectMood = (text) => {
  if (hasKeyword(text, ["urgent", "stresse", "rapidement", "vite"])) return "pressé";
  if (hasKeyword(text, ["hésite", "indecis", "je ne sais pas"])) return "hesitant";
  if (hasKeyword(text, ["merci", "parfait", "top", "genial"])) return "positif";
  return "neutre";
};

const extractName = (text) => {
  const match = text.match(/(?:je m'appelle|moi c'est)\s+([a-zA-ZÀ-ÿ'-]+)/i);
  return match ? match[1] : null;
};

const toneForMood = (mood) => {
  if (mood === "pressé") return "direct";
  if (mood === "hesitant") return "rassurant";
  if (mood === "positif") return "enthousiaste";
  return "equilibre";
};

const scoreProducts = (products, intent, budget, category, cartSummary) =>
  products
    .map((product) => {
      let score = product.rating * 10;
      if (budget && product.price <= budget) score += 12;
      if (budget && product.price > budget) score -= 9;
      if (category && product.category === category) score += 10;
      if (intent === "cart" && (cartSummary.count || 0) > 0) score += 3;
      if (product.stock < 8) score -= 2;
      return { ...product, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

const buildSimulatedReply = ({
  message,
  memory,
  cartSummary,
  products,
  budget,
  category,
  intent,
  profile,
  mood
}) => {
  const ranked = scoreProducts(products, intent, budget, category, cartSummary);
  const top = ranked[0];
  const second = ranked[1];
  const third = ranked[2];
  const recentUserTone = (memory || [])
    .filter((m) => m.role === "user")
    .slice(-2)
    .map((m) => m.content.toLowerCase())
    .join(" ");
  const urgent = hasKeyword(`${message} ${recentUserTone}`, [
    "urgent",
    "vite",
    "maintenant",
    "rapidement"
  ]);

  const customerName = profile?.name ? `${profile.name}, ` : "";
  const tone = toneForMood(mood);
  const intros = {
    direct: `${customerName}allons droit au but.`,
    rassurant: `${customerName}je t'accompagne pas a pas.`,
    enthousiaste: `${customerName}super, on va faire une commande premium.`,
    equilibre: `${customerName}je te propose une approche claire et efficace.`
  };

  if (intent === "policy") {
    return `${intros[tone]} Livraison express 24-48h, retours 14 jours, paiement securise. Si tu veux je te donne directement le meilleur duo produit + accessoire selon ton budget.`;
  }

  if (intent === "comparison" && top && second) {
    return `${intros[tone]} ${top.name} domine en performance (${top.rating}/5), ${second.name} est plus equilibré en prix. Verdict provisoire: ${budget && top.price <= budget ? top.name : second.name}. Je peux finaliser avec ton usage principal exact.`;
  }

  if (intent === "cart") {
    if ((cartSummary.count || 0) === 0) {
      return `${intros[tone]} Ton panier est vide: je te propose de commencer avec ${top?.name || "un produit premium"} puis ${second?.name || "un accessoire malin"} pour un panier coherent.`;
    }
    const deliveryTip =
      cartSummary.delivery === "express"
        ? "Tu as choisi l'express, parfait pour une livraison rapide."
        : "Tu peux basculer en express si c'est urgent.";
    return `${intros[tone]} Ton panier contient ${cartSummary.count} article(s) pour ${cartSummary.total || 0} EUR. ${deliveryTip} Optimisation recommandee: ajouter ${top?.name || "un produit note premium"} et retirer les doublons non prioritaires.`;
  }

  if (intent === "empathy") {
    return `${intros[tone]} Je comprends ton contexte ${mood === "pressé" ? "urgent" : "et je m'adapte"}: je te propose une decision simple en 3 etapes, selection, validation panier, commande assistee.`;
  }

  if (top) {
    const budgetLine = budget
      ? `Avec un budget autour de ${budget} EUR,`
      : "Selon ton besoin,";
    const urgencyLine = urgent
      ? "je privilegie des choix simples a valider tout de suite."
      : "je peux aussi te proposer une alternative plus premium.";
    return `${intros[tone]} ${budgetLine} je te conseille ${top.name} (${top.price} EUR, note ${top.rating}/5). ${second ? `Alternative solide: ${second.name} (${second.price} EUR).` : ""} ${third ? `Option luxe: ${third.name}.` : ""} ${urgencyLine}`.trim();
  }

  return `${intros[tone]} Donne-moi ton budget, ton usage principal et ton delai de livraison, et je te fais une reco ultra precise.`;
};

app.post("/api/chat", async (req, res) => {
  try {
    const {
      message,
      mode = "simulate",
      memory = [],
      cartSummary = {},
      products = [],
      profile = {}
    } = req.body ?? {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message invalide." });
    }

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ error: "Catalogue produit manquant." });
    }

    const normalizedMessage = message.trim().toLowerCase();
    const normalizedKey = `${mode}::${normalizedMessage}::${cartSummary.count || 0}`;
    if (replyCache.has(normalizedKey)) {
      return res.json({ ...replyCache.get(normalizedKey), source: "cache" });
    }

    const sanitizedMemory = Array.isArray(memory)
      ? memory
          .slice(-6)
          .filter(
            (item) =>
              item &&
              typeof item === "object" &&
              ["user", "assistant"].includes(item.role) &&
              typeof item.content === "string"
          )
      : [];

    const safeCart =
      typeof cartSummary === "object"
        ? { count: Number(cartSummary.count) || 0, total: Number(cartSummary.total) || 0 }
        : { count: 0, total: 0 };

    const budget = parseBudget(message);
    const category = detectCategory(normalizedMessage);
    const intent = intentFromText(normalizedMessage);
    const mood = detectMood(normalizedMessage);
    const extractedName = extractName(message);
    const profileUpdates = {
      ...(extractedName ? { name: extractedName } : {}),
      ...(budget ? { budget } : {}),
      mood,
      ...(category ? { preferredCategory: category } : {})
    };

    const simulationContext = {
      message,
      memory: sanitizedMemory,
      cartSummary: safeCart,
      products,
      budget,
      category,
      intent,
      profile: { ...profile, ...profileUpdates },
      mood
    };
    const simulatedReply = buildSimulatedReply(simulationContext);
    const suggestedActions = [];
    if (intent === "cart") suggestedActions.push("Ouvrir le panier assiste");
    if (intent === "recommendation") suggestedActions.push("Appliquer le filtre categorie conseille");
    if (intent === "comparison") suggestedActions.push("Comparer les 2 meilleurs produits");
    if (suggestedActions.length === 0) suggestedActions.push("Donner budget + usage + delai");

    let finalReply = simulatedReply;
    let source = "simulate";

    const wantsGpt = mode === "gpt";
    if (wantsGpt && client) {
      const cartContext = `Panier: ${safeCart.count} article(s), total ${safeCart.total} EUR.`;
      const completion = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "Tu es Nova AI, assistant e-commerce humanoide ultra naturel. Tu comprends les emotions et l'intention, et tu proposes des decisions claires, utiles et executees."
          },
          {
            role: "system",
            content:
              "Tu as un moteur de simulation interne. Utilise son analyse comme base mais ameliore la qualite conversationnelle."
          },
          {
            role: "system",
            content: `Analyse interne: ${simulatedReply}. Humeur detectee: ${mood}.`
          },
          {
            role: "system",
            content: `Contexte: ${cartContext}. Profil client: ${JSON.stringify({
              ...profile,
              ...profileUpdates
            })}`
          },
          ...sanitizedMemory,
          { role: "user", content: message }
        ],
        temperature: 0.68,
        max_tokens: 280
      });

      const gptReply = completion.choices?.[0]?.message?.content?.trim();
      if (gptReply) {
        finalReply = gptReply;
        source = "gpt";
      }
    }

    if (wantsGpt && !client) {
      source = "simulate";
      finalReply = `${simulatedReply} (Nova Turbo indisponible sans OPENAI_API_KEY, bascule intelligente activee.)`;
    }

    const payload = { reply: finalReply, source, profileUpdates, suggestedActions };
    replyCache.set(normalizedKey, payload);
    if (replyCache.size > 50) {
      const oldestKey = replyCache.keys().next().value;
      replyCache.delete(oldestKey);
    }
    return res.json(payload);
  } catch (error) {
    console.error("Erreur API OpenAI:", error);
    return res.status(500).json({
      error: "Erreur serveur durant la génération de réponse."
    });
  }
});

app.listen(port, () => {
  console.log(`Serveur lancé sur http://localhost:${port}`);
});
