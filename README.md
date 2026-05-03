# StockFlow OS - Local Web Application

Une application locale moderne de gestion de stock, commandes et produits pour vendeurs de pièces automobiles, conçue avec la stack MERN et une UI/UX premium.

## 🚀 Fonctionnalités
- Tableau de bord en temps réel
- Gestion des Produit et Images
- Gestion des Commandes et Mouvements de Stock 
- Totalement bilingue : Français & Arabe (avec gestion RTL automatique)
- Exécution 100% Locale, aucune dépendance cloud requise.

## 🛠 Prérequis Locaux
1. [Node.js](https://nodejs.org/en/) v18+
2. [MongoDB](https://www.mongodb.com/try/download/community) installé et en cours d'exécution localement (`mongodb://127.0.0.1:27017`)

## ⚙️ Installation et Démarrage

1. **Installer les dépendances principales (racine) :**
   ```bash
   npm install
   ```
2. **Indexer la base de données & Créer un compte admin initial :**
   ```bash
   npm run seed
   ```
   > Cela injecte l'utilisateur: `admin` et le mot de passe: `admin123`
   
3. **Démarrer l'environnement :**
   Une seule commande exécute le client (Vite) et le backend (Express).
   ```bash
   npm run dev
   ```

4. **Accès :**
   L'application sera disponible sur `http://localhost:5173`. L'API backend écoute sur le port `5000`.

## 💼 Architecture 
- Backend : ExpressJS, Mongoose (MongoDB Local), Multer (Sauvegarde images dans `backend/uploads`)
- Frontend : ReactJS, TailwindCSS (+ Plugin RTL), Zustand, Framer Motion, Axios.
