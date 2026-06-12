# ECOSCAN RE2020 🐳🌱

Un calculateur d'empreinte carbone et de conformité **RE2020** haut de gamme pour l'analyse d'éco-conception de bâtiments, spécialement conçu pour les architectes, ingénieurs et promoteurs.

Cette application vous permet de concevoir des structures responsables en sélectionnant des alternatives bio-sourcées, d'estimer les coûts d'achat et de générer un diagnostic d'impact environnemental.

---

## ✨ Fonctionnalités Clés

- **Diagnostic Carbone & Thermique** : Simulation en temps réel de votre impact carbone ($kg\ CO_2$) et de vos résistances thermiques (valeurs R, épaisseurs).
- **Base de Données FDES Intégrée** : Catalogue complet de matériaux de construction (Bétons bas carbone, isolants bio-sourcés, revêtements, etc.).
- **Calculateur de dalles optimisé** : Grille de saisie à configuration unifiée et parfaitement alignée, affichant clairement les quantités, coûts unitaires, facteurs FDES, prix d'achat globaux et empreintes environnementales.
- **Assistance IA (Gemini)** : Diagnostic d'éco-conception pour vous guider vers la meilleure conformité RE2020.
- **Export complet** : Génération de fiches récapitulatives et de rapports complets.

---

## 🛠️ Pile Technique (Stack)

- **Frontend** : [React](https://react.dev) (v19) avec [Vite](https://vitejs.dev), [Tailwind CSS](https://tailwindcss.com) (v4) pour un style moderne et responsive, et [Motion](https://motion.dev) pour des transitions fluides.
- **Backend / Serveur de Production** : [Express](https://expressjs.com) (Node.js) configuré en TypeScript avec compilation optimisée en CommonJS (`dist/server.cjs`) via `esbuild`.
- **Base de Données & Services** : Intégration [Firebase / Firestore](https://firebase.google.com) pour la persistance durable de vos fiches de projet.

---

## 🚀 Démarrage Rapide en Local

Suivez ces étapes pour installer et lancer le projet sur votre machine en local :

### 1. Prérequis
Assurez-vous d'avoir [Node.js](https://nodejs.org/) installé (version 18+ recommandée).

### 2. Téléchargement ou Clonage
Si vous utilisez la version exportée sous forme de fichier `.zip`, extrayez le dossier.

### 3. Installation des dépendances
Ouvrez votre terminal dans le dossier du projet et installez vos bibliothèques :
```bash
npm install
```

### 4. Configuration de l'environnement (`.env`)
Créez un fichier `.env` à la racine (voir `.env.example` pour les modèles de clés) pour configurer vos clés API et services tiers :
```env
# Clé API pour l'analyse IA
GEMINI_API_KEY=votre_cle_api_ici
```

### 5. Mode Développement
Pour lancer le serveur de développement en local :
```bash
npm run dev
```
Ouvrez ensuite [http://localhost:3000](http://localhost:3000) dans votre navigateur.

### 6. Build pour la Production
Pour compiler l'application en vue d'une mise en production :
```bash
npm run build
```
Et lancez la version de production :
```bash
npm run start
```

---

## ⚙️ Scripts Disponibles

Dans le fichier `package.json`, vous disposez des commandes suivantes :
- `npm run dev` : Démarre le serveur TypeScript local avec `tsx`.
- `npm run build` : Génère le build statique de Vite et compile le serveur en un fichier optimisé unique `dist/server.cjs`.
- `npm run start` : Lance le serveur Node.js final de production.
- `npm run lint` : Effectue le contrôle de type TypeScript statique.
- `npm run clean` : Supprime les builds de distribution précédents.

---

*Développé avec soin pour l'éco-conception intelligente des dalles et des enveloppes de bâtiment.* 🌍
