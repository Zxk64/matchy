# Matchy - Plateforme de Rencontre

## Description du projet

Matchy est une application web de rencontre permettant aux utilisateurs de créer un profil, consulter des profils, aimer des profils, gérer des matchs et recevoir des notifications.

L'application utilise une architecture complète :
- **Frontend** : React + Vite
- **Backend** : Express (Node.js)
- **Base de données** : MySQL + MongoDB
- **Conteneurisation** : Docker

---

## Prérequis

Avant de commencer, assurez-vous d'avoir installé les logiciels suivants sur votre ordinateur :

| Logiciel | Version minimale | Lien de téléchargement |
|----------|------------------|------------------------|
| Node.js | 18.x ou supérieure | [https://nodejs.org/](https://nodejs.org/) |
| Docker Desktop | Dernière version | [https://www.docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop) |
| Git | Dernière version | [https://git-scm.com/downloads](https://git-scm.com/downloads) |

Note importante : Docker Desktop est obligatoire.

### Vérification des installations

Ouvrez un terminal (PowerShell sur Windows, Terminal sur macOS/Linux) et exécutez :

```bash
node --version
npm --version
docker --version
docker-compose --version
git --version
```

Chaque commande doit afficher un numéro de version. Si une commande retourne une erreur, réinstallez le logiciel correspondant.

---

## Structure du projet

```
equipe5_TravailDeSession/
├── Backend/           → API Express (Node.js)
│   ├── docker-compose.yml
│   ├── package.json
│   ├── public/photos/ → Photos des profils
│   └── src/
│       ├── config/    → Configuration (DB, upload)
│       ├── controllers/ → Logique métier
│       ├── middleware/ → Authentification
│       ├── models/    → Modèles de données
│       ├── routes/    → Routes API
│       └── server.js  → Point d'entrée du serveur
├── frontend/          → Application React + Vite
│   ├── package.json
│   ├── index.html
│   ├── public/        → Images et polices
│   └── src/
│       ├── api/       → Appels API
│       ├── components/ → Composants réutilisables
│       ├── context/   → Gestion de l'authentification
│       ├── pages/     → Pages de l'application
│       └── style/     → Fichiers CSS
├── docs/              → Documentation et scripts SQL
│   ├── shema.sql      → Structure de la base de données
│   └── peuplement.sql → Données de test
└── README.md          → Ce fichier
```

---

## Installation étape par étape

### Étape 1 : Cloner le projet

Ouvrez un terminal et exécutez :

```bash
git clone https://github.com/4GW-BB-H26/equipe5_TravailDeSession.git
cd equipe5_TravailDeSession
```

---

### Étape 2 : Créer et configurer la base de données

Le projet utilise Docker Desktop pour faire fonctionner les serveurs MySQL (données utilisateurs) et MongoDB (notifications) sans aucune installation complexe sur votre système.

#### 2.1 Configuration de la sécurité (.env)

Avant de lancer les serveurs, vous devez configurer vos accès personnels.
Dans le dossier Backend, créez un fichier nommé .env.
Copiez le contenu ci-dessous et modifiez le mot de passe par le vôtre :

```bash
DB_HOST=127.0.0.1
DB_USER=Matchy
DB_PASSWORD=VOTRE_MOT_DE_PASSE_ICI
DB_NAME=matchy_db
PORT=4000
MONGO_URL=mongodb://localhost:27017/matchy
JWT_SECRET=matchy_2026_cle_secrete
```

Important : Assurez-vous que le mot de passe dans votre fichier docker-compose.yml (sous MYSQL_PASSWORD) est identique à celui du .env.

### 2.2 Démarrer les serveurs via Docker Desktop

Dans votre terminal, allez dans le dossier Backend et lancez la commande d'initialisation :

```bash
cd Backend
docker-compose up -d
```

Retournez dans l'interface de Docker Desktop. Vous verrez un groupe nommé Matchy contenant deux conteneurs : mysql_db et mongo_db. Ils doivent être accompagnés d'une icône verte indiquant "Running".

#### 2.3 Initialiser MySQL avec l'onglet "Exec"

Plutôt que d'utiliser des commandes système, nous allons utiliser le terminal intégré de Docker :
  Dans Docker Desktop, cliquez sur le conteneur mysql_db.
  Cliquez sur l'onglet "Exec" en haut de la fenêtre.
  Entrez la commande suivante pour vous connecter à MySQL :

```bash
mysql -u Matchy -p
```

Tapez votre mot de passe (celui défini dans le .env).

Pour créer les tables et les utilisateurs, nous allons utiliser l'onglet Exec de Docker Desktop :

Dans Docker Desktop, allez dans l'onglet Containers et cliquez sur mysql_db.
Cliquez sur l'onglet "Exec" situé dans la barre supérieure.
Création des tables :
Ouvrez le fichier docs/shema.sql sur votre PC et copiez tout le texte (Ctrl+A, Ctrl+C).
Dans l'onglet Exec de Docker, connectez-vous : mysql -u Matchy -p
Tapez votre mot de passe.
Une fois l'invite mysql> apparue, tapez USE matchy_db; puis collez tout le texte du script. Appuyez sur Entrée.

Peuplement des données :

Faites la même chose avec le contenu du fichier docs/peuplement.sql. Copiez le texte et collez-le directement dans l'onglet Exec après les tables.

#### 2.4 Vérification finale

Toujours dans l'onglet Exec, vous pouvez vérifier que tout est fonctionnel en tapant :

```sql
SHOW DATABASES;
USE matchy_db;
SHOW TABLES;
SELECT * FROM utilisateurs;
exit
```

---

### Étape 3 : Configurer le Backend

#### 3.1 Installer les dépendances

```bash
cd Backend
npm install
```

> Cette commande télécharge toutes les bibliothèques Node.js nécessaires. Cela peut prendre quelques minutes.

#### 3.2 Vérifier la configuration de la base de données

Ouvrez le fichier `Backend/src/config/db.js` et assurez-vous que les paramètres correspondent à ceux de Docker :

```javascript
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'rootpassword',
  database: 'matchy_db',
  port: 3306
});
```

> **Important** : Si vous avez modifié les identifiants dans `docker-compose.yml`, mettez à jour ce fichier en conséquence.

#### 3.3 Démarrer le serveur Backend

```bash
npm start
```

> Le serveur démarre sur le port 5000. Vous devriez voir un message comme : `Serveur démarré sur le port 5000`

> **Gardez ce terminal ouvert** le serveur doit rester actif.

---

### Étape 4 : Configurer le Frontend

Ouvrez un **nouveau terminal** (ne fermez pas celui du Backend).

#### 4.1 Se déplacer dans le dossier frontend

```bash
cd frontend
```

#### 4.2 Installer les dépendances

```bash
npm install
```

#### 4.3 Démarrer l'application Frontend

```bash
npm run dev
```

> L'application démarre sur `http://localhost:5173`. Ouvrez ce lien dans votre navigateur.

> **Gardez ce terminal ouvert** également.

---

## Résumé des commandes (rapide)

Si vous avez déjà tout installé et que vous voulez simplement relancer le projet :

**Terminal 1 - Docker :**
```bash
cd Backend
docker-compose up -d
```

**Terminal 2 - Backend :**
```bash
cd Backend
npm start
```

**Terminal 3 - Frontend :**
```bash
cd frontend
npm run dev
```

Puis ouvrez [http://localhost:5173](http://localhost:5173) dans votre navigateur.

---

## Fonctionnalités de l'application

### Authentification
- Inscription d'un nouvel utilisateur
- Connexion / Déconnexion
- Gestion du profil utilisateur

### Profils
- Création et modification du profil
- Upload de photo de profil
- Consultation des profils des autres utilisateurs

### Interactions
- **Likes** : Aimer un profil
- **Matchs** : Voir les matchs réciproques
- **Notifications** : Recevoir des alertes de likes et matchs

### Pages principales
| Page | Description |
|------|-------------|
| Accueil | Page d'accueil avec présentation |
| Inscription | Création de compte |
| Connexion | Authentification |
| Page principale | Consultation des profils (swipe) |
| Profil | Gestion du profil personnel |
| Favoris | Liste des profils aimés |

---

## Technologies utilisées

### Frontend
- React 18
- Vite (bundler)
- React Router DOM
- Axios (appels API)
- CSS personnalisé

### Backend
- Node.js
- Express.js
- JWT (authentification)
- Multer (upload de fichiers)
- MySQL2 (base de données relationnelle)
- MongoDB

### Base de données
- **MySQL** : Données utilisateurs, profils, likes, matchs
- **MongoDB** : Notifications

### Conteneurisation
- Docker
- Docker Compose

---

## Structure de la base de données

### Tables MySQL principales

| Table | Description |
|-------|-------------|
| `utilisateurs` | Comptes utilisateurs (email, mot de passe hashé) |
| `profils` | Informations des profils (nom, âge, bio, photo, etc.) |
| `likes` | Enregistrement des likes entre utilisateurs |
| `matchs` | Matchs réciproques |

### Collection MongoDB

| Collection | Description |
|------------|-------------|
| `notifications` | Notifications de likes et matchs |

---

## Organisation de l'équipe

| Membre | Responsabilités |
|--------|-----------------|
| Zakaria Benmerabet | Authentification et gestion des utilisateurs, gestion des profils et upload de photos |
| Adam Ammour | page d'inscription, diagrame de cas d'utilisation, encryptage des mots de passe, revision du document, implementation des like en db mongo, notification match entre deux personnes. |
| Édouard Bélanger | Authentification et gestion des utilisateurs, Page de profil, Agenda, notification sur mongo (nosql) |
| Ryan Zeroual | Page principales, page favoris, api random user,  systeme de cookie (jwt), implementation des favors en nosql |

---

## Livrables

- Dépôt GitHub complet
- Frontend fonctionnel (React + Vite)
- Backend fonctionnel (Express + Node.js)
- Base de données MySQL opérationnelle
- Base de données MongoDB opérationnelle
- Docker et Docker Compose configurés
- Documentation complète (README)
- Scripts SQL de création et de peuplement

