# NovaShop + Nova AI

## Présentation

NovaShop est un prototype de boutique e-commerce enrichi d'un assistant conversationnel Nova AI. Le projet combine une interface produit moderne, un panier interactif, des suggestions intelligentes et une assistance vocale.

Nova AI fonctionne en deux modes :
- `Nova Simule+` : moteur local sur le serveur Express, capable de générer des réponses conversationnelles contextuelles en utilisant les données du catalogue, le panier, le profil client et l'humeur.
- `Nova Turbo GPT` : lorsque la clé OpenAI est présente, le serveur fait appel à l'API OpenAI (`gpt-4o-mini`) pour enrichir les réponses tout en conservant une logique métier e-commerce.

## Architecture du projet

Fichiers principaux :
- `index.html` : structure HTML de l'application, widget de chat Nova, tiroir panier, filtres de recherche, sections produit, FAQ.
- `styles.css` : styles visuels, thèmes, animations de transition, parallax et design responsive.
- `app.js` : logique client, gestion du catalogue, interaction produit, chat Nova, sauvegarde locale, voix et fallback.
- `server.js` : serveur Express, point de terminaison `/api/health`, endpoint `/api/chat`, simulation conversationnelle et intégration OpenAI.
- `package.json` : dépendances et script de démarrage.

## Fonctionnalités détaillées du chatbot Nova

### 1. Conversation intelligente
Nova AI analyse le message utilisateur et détermine :
- l'intention (`recommendation`, `comparison`, `policy`, `cart`, `empathy`, `generic`)
- la catégorie de produit recherchée (`audio`, `wearable`, `gaming`)
- le budget mentionné
- l'humeur de l'utilisateur (`pressé`, `hésitant`, `positif`, `neutre`)
- extraction du prénom si l'utilisateur dit `je m'appelle`

Le serveur construit ensuite une réponse personnalisée avec des recommandations produits et un ton adapté.

### 2. Mode hybride local / GPT

- Si une clé OpenAI est configurée dans `.env`, le backend peut appeler l'API OpenAI via le mode `gpt`.
- Si le serveur n'est pas disponible ou que l'utilisateur choisit le mode `simulate`, Nova génère une réponse locale fiable.
- Le client exécute un check régulier sur `/api/health` pour basculer automatiquement en mode local si nécessaire.

### 3. Mémoire et profil client

Le chatbot conserve localement dans le navigateur :
- l'historique de conversation (`state.memory`)
- le profil utilisateur (`state.profile`)
- la catégorie préférée détectée
- le panier et les favoris

Ces données sont sauvegardées dans `localStorage` sous les clés `nova_ai_memory`, `nova_profile`, `nova_cart`, `nova_wishlist`.

### 4. Assistance vocale

Nova AI propose une interaction vocale complète :
- `SpeechRecognition` (reconnaissance vocale) active le micro pour transformer la voix en texte.
- `SpeechSynthesis` lit les réponses du bot à voix haute si l'utilisateur active l'option.
- La reconnaissance vocale est configurée en français (`fr-FR`).
- Le texte généré vocalement est soumis automatiquement au chat.

### 5. Comportement de fallback local

Si le backend est inaccessible, Nova utilise une logique locale pour répondre :
- recommande des produits en fonction du budget
- fournit des conseils sur le panier
- répond aux questions de livraison, retours, garantie

## Experience utilisateur

### Catalogue et UX
- filtres par catégorie (`Tous`, `Audio`, `Wearable`, `Gaming`)
- recherche instantanée
- tri par pertinence, prix, note, nom
- affichage de suggestions `smart picks`
- panier interactif avec ajout, suppression, quantités
- drawer de checkout rapide
- support de thèmes visuels (`Aurora`, `Crystal`, `Sunset`)
- effet parallax et animations de reveal

### Chat Nova
- bouton flottant `Nova AI`
- fenêtre de chat avec statut actif
- suggestions de phrases rapides (`Budget -100 EUR`, `Je veux un setup gaming complet`, etc.)
- messages système et messages utilisateur séparés
- actions suggérées affichées après chaque réponse

## Installation

1. Installer les dépendances :

```bash
npm install
```

2. Créer un fichier `.env` (si vous souhaitez activer OpenAI) :

```env
OPENAI_API_KEY=ta_cle_api
PORT=3000
```

3. Démarrer le serveur :

```bash
npm start
```

4. Ouvrir dans le navigateur :

```text
http://localhost:3000
```

## Configuration et bonnes pratiques

- Ne jamais exposer la clé OpenAI dans `app.js` ou `index.html`.
- Garder la clé uniquement dans `.env` côté serveur.
- Si le port `3000` est pris, modifier `PORT` dans `.env`.
- En cas d'absence de clé, l'application fonctionne en mode de simulation locale.

## Comment le chatbot traite une requête

1. Le client envoie le message utilisateur à `/api/chat`.
2. Le serveur normalise le texte, détecte l'intention, le budget, la catégorie et l'humeur.
3. Un score est calculé sur le catalogue de produits pour proposer les 3 meilleures recommandations.
4. Le serveur renvoie une réponse structurée, éventuellement enrichie par GPT si disponible.
5. Le client affiche la réponse, la lit à voix haute si activé, actualise le profil et la mémoire locale.

## Points forts du projet

- assistant conversationnel adapté au e-commerce
- reconnaissance et synthèse vocale intégrées
- fallback intelligent sans OpenAI
- mémoire utilisateur persistante
- interface produit complète avec panier et favoris
- serveur Express minimaliste qui protège la clé API

---

Ce README décrit précisément le fonctionnement du chatbot Nova, son assistance vocale et le comportement du backend. N'hésite pas à ajouter une section `Personnalisation` si tu veux décrire d'autres scénarios métier spécifiques.
