# 🛒 StockApp - Guide d'Installation

> Guide complet pour installer et lancer **StockApp** sur votre PC Windows.

---

## 📋 Prérequis

Avant de commencer, installe ces deux logiciels :

| Logiciel | Lien de téléchargement | Remarque |
|----------|----------------------|----------|
| **Node.js** (v18+) | [https://nodejs.org](https://nodejs.org) | Choisis la version **LTS**, clique "Next" partout |
| **MongoDB Community** | [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community) | Pendant l'installation, coche **"Install as a Service"** pour qu'il démarre automatiquement |

> 💡 **Astuce** : Après installation, redémarre ton PC pour que tout soit bien configuré.

---

## 🚀 Étapes d'Installation

### Étape 1 — Installer Git (si ce n'est pas déjà fait)

Télécharge et installe Git depuis : [https://git-scm.com/downloads/win](https://git-scm.com/downloads/win)

Clique "Next" partout avec les options par défaut.

---

### Étape 2 — Cloner le projet sur le Bureau

1. Fais un **clic droit** sur le **Bureau** (Desktop)
2. Clique sur **"Open in Terminal"** (ou **"Ouvrir dans le terminal"**)
3. Copie et colle cette commande, puis appuie sur **Entrée** :

```bash
git clone https://github.com/TON_USERNAME/mern-stock-app.git
```

> ⚠️ Remplace `TON_USERNAME` par le nom d'utilisateur GitHub du propriétaire du projet.

Tu devrais maintenant voir un dossier **`mern-stock-app`** sur ton Bureau.

---

### Étape 3 — Installer les dépendances

1. Ouvre le dossier **`mern-stock-app`** sur ton Bureau
2. Fais un **clic droit** dans le dossier (sur un espace vide)
3. Clique sur **"Open in Terminal"**
4. Copie et colle ces commandes **une par une**, en appuyant sur **Entrée** après chaque :

```bash
npm install
```

```bash
cd backend && npm install && cd ..
```

```bash
cd frontend && npm install && cd ..
```

> ⏳ Chaque commande peut prendre 1-2 minutes. Attends que chacune se termine avant de passer à la suivante.

---

### Étape 4 — Remplir la base de données (première fois uniquement)

Dans le même terminal, tape :

```bash
cd backend && node seed.js && cd ..
```

Tu devrais voir :
```
✅ Users Created
✅ Products Created
✅ Initial Movements Created
✅ Orders Created
🚀 Database Seeded successfully!
```

---

### Étape 5 — Créer le raccourci sur le Bureau

Dans le même terminal, tape :

```bash
powershell -ExecutionPolicy Bypass -File create-shortcut.ps1
```

Tu verras :
```
[OK] Icon created
Desktop shortcut created successfully!
```

Appuie sur une touche pour fermer le script.

---

### Étape 6 — Lancer l'application ! 🎉

1. Ferme le terminal
2. Sur ton **Bureau**, tu trouveras un raccourci **"StockApp"** avec une icône
3. **Double-clique** dessus
4. Attends quelques secondes — le navigateur s'ouvrira automatiquement avec l'application

---

## 🔑 Identifiants de Connexion

| Rôle | Utilisateur | Mot de passe |
|------|-------------|-------------|
| **Administrateur** | `admin` | `admin123` |
| **Vendeur** | `vendeur` | `vendeur123` |

---

## ❓ Problèmes Fréquents

### "Node.js is not installed"
→ Installe Node.js depuis [nodejs.org](https://nodejs.org) et **redémarre ton PC**.

### L'application ne s'ouvre pas dans le navigateur
→ Attends un peu plus longtemps (30 secondes max). Si rien ne se passe, ouvre manuellement : [http://localhost:5173](http://localhost:5173)

### Erreur de connexion à la base de données
→ Vérifie que MongoDB est bien lancé :
1. Appuie sur `Win + R`, tape `services.msc`, appuie sur Entrée
2. Cherche **"MongoDB Server"** dans la liste
3. Vérifie que le statut est **"En cours d'exécution"** (Running)
4. Si non, fais un clic droit → **Démarrer**

### Comment arrêter l'application ?
→ Ferme la fenêtre minimisée dans la barre des tâches (celle du serveur).

---

> 📌 **Note** : La première fois que tu lances l'app, ça peut prendre un peu plus de temps car les serveurs démarrent pour la première fois.
