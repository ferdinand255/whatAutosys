# 🤖 WhatsApp AI Bot - Système d'Automatisation Intelligent

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![WhatsApp Web.js](https://img.shields.io/badge/WhatsApp%20Web.js-1.23.0-brightgreen.svg)](https://github.com/pedroslopez/whatsapp-web.js)
[![Mistral AI](https://img.shields.io/badge/Mistral%20AI-Latest-blue.svg)](https://mistral.ai/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Un bot WhatsApp intelligent qui utilise l'IA Mistral pour générer des réponses automatiques contextuelles. Le bot s'adapte au style de communication de chaque utilisateur et supporte les conversations privées et les groupes.

## ✨ Fonctionnalités Principales

### 🧠 Intelligence Artificielle
- **Réponses contextuelles** avec Mistral AI
- **Adaptation automatique** au style de communication de l'utilisateur
- **Mémoire conversationnelle** : Se souvient des conversations précédentes
- **Analyse d'urgence** : Priorise les messages importants

### 💬 Gestion des Conversations
- **Messages privés** : Réponses personnalisées et adaptées
- **Groupes WhatsApp** : Participation intelligente avec cooldown anti-spam
- **Filtrage intelligent** : Ignore les stickers, médias et messages non pertinents
- **Commandes de contrôle** : `/status`, `/stats`, `/help`, `/stop`, `/start`

### 🛡️ Sécurité et Contrôle
- **Filtrage temporel** : Ne répond qu'aux nouveaux messages (post-démarrage)
- **Listes blanches/noires** : Contrôle précis des contacts et groupes autorisés
- **Délais aléatoires** : Protection contre la détection automatique
- **Gestion d'erreurs robuste** : Récupération automatique des pannes

### 📊 Monitoring et Logs
- **Logs détaillés** : Conversations et erreurs tracées
- **Statistiques en temps réel** : Taux de réponse, messages traités
- **Mode debug** : Diagnostic approfondi des problèmes

## 🚀 Installation Rapide

### Prérequis
- **Node.js** 18+ ([Télécharger](https://nodejs.org/))
- **npm** ou **yarn**
- **Compte WhatsApp** actif
- **Téléphone** avec WhatsApp installé
- **Clé API Mistral** ([Obtenir ici](https://console.mistral.ai/))

### 1. Cloner le projet
```bash
git clone https://github.com/ferdinand255/whatAutosys.git
cd whatAutosys
```

### 2. Installer les dépendances
```bash
npm install
```

### 3. Configuration
```bash
# Copier le fichier de configuration exemple
cp config.example.js config.js

# Éditer config.js avec votre clé API Mistral
# Obtenez votre clé sur: https://console.mistral.ai/
```

Modifiez `config.js` :
```javascript
module.exports = {
    MISTRAL_API_KEY: 'votre_clé_api_mistral_ici',
    BOT_CONFIG: {
        // Vos configurations personnalisées
    }
};
```

## 📱 Utilisation

### Démarrage du bot simple (sans IA)
```bash
npm start
```

### 🤖 Démarrage du Bot IA
```bash
# Version sécurisée (recommandée)
npm run start-ai

# Version démo (clé API dans le code)
npm run start-ai-demo
```

**Le bot va automatiquement :**
1. 📱 Générer un QR code dans le terminal
2. 🔗 Attendre que vous le scanniez avec WhatsApp
3. ✅ Établir la connexion et maintenir la session
4. 🧠 Répondre intelligemment avec Mistral AI
5. 📚 Utiliser l'historique pour le contexte
6. 🎭 S'adapter au style de chaque utilisateur

### Commandes de contrôle du bot IA
Une fois connecté, envoyez ces commandes via WhatsApp :
- `/status` - État du bot et statistiques
- `/stats` - Statistiques détaillées d'utilisation
- `/help` - Liste des commandes disponibles
- `/stop` - Désactiver les réponses automatiques
- `/start` - Réactiver les réponses automatiques

### Envoi de messages via ligne de commande
```bash
node index.js send +33123456789 "Votre message ici"
```

### Exécution des tests
```bash
# Tests du bot de base
npm test

# Tests du bot avec IA Mistral
npm run test-ai

# Test rapide de l'API Mistral
npm run test-mistral

# Tests avec numéro de téléphone pour tester l'envoi
node test.js +33123456789
```

## 📋 Fonctionnalités

### ✅ Implémentées
- **Connexion à WhatsApp Web** : QR code et authentification automatique
- **Envoi de messages** : Messages texte vers des contacts spécifiques
- **Réception de messages** : Écoute et traitement des messages entrants
- **Gestion des sessions** : Maintien de session et reconnexion automatique
- **Logs et suivi** : Enregistrement dans `conversations.log` et `error.log`
- **Délais aléatoires** : Protection contre la détection automatique
- **Tests automatisés** : Suite de tests complète

### 🤖 Nouvelles fonctionnalités IA (Mistral AI)
- **Réponses automatiques intelligentes** : Génération de réponses contextuelles
- **Analyse de l'historique** : Utilise les conversations précédentes pour le contexte
- **Filtrage intelligent** : Détermine automatiquement quand répondre
- **Analyse d'urgence** : Priorise les messages urgents avec réponse plus rapide
- **Commandes de contrôle** : Gestion du bot via WhatsApp (/status, /help, etc.)
- **Listes de contacts** : Support des listes blanches/noires
- **Statistiques d'usage** : Suivi détaillé des performances

### 🔧 Fonctionnalités de sécurité
- Délais aléatoires entre les messages (2-5 secondes pour l'IA)
- Authentification locale persistante
- Gestion des erreurs et reconnexion automatique
- Logs détaillés pour le suivi
- Protection contre les boucles de réponses automatiques
- Filtrage des commandes système pour éviter les conflits

## 📁 Structure des fichiers

```
whatsapp-automation-test/
├── index.js              # Script principal du bot de base
├── whatsapp-ai-bot.js    # Bot étendu avec IA Mistral
├── mistral-ai.js         # Module d'intégration Mistral AI
├── ai-bot-runner.js      # Script de démarrage du bot IA
├── test.js               # Suite de tests du bot de base
├── test-ai.js            # Suite de tests du bot IA
├── package.json          # Configuration npm et dépendances
├── README.md             # Documentation (ce fichier)
├── .gitignore            # Fichiers à ignorer par Git
├── conversations.log     # Log des conversations (créé automatiquement)
├── error.log            # Log des erreurs (créé automatiquement)
└── .wwebjs_auth/        # Dossier d'authentification (créé automatiquement)
```

## 🧪 Tests disponibles

Le script de test (`test.js`) inclut :

1. **Test de connexion** : Vérification de la connexion à WhatsApp Web
2. **Test d'envoi** : Envoi d'un message de test (nécessite un numéro)
3. **Test de réception** : Attente d'un message entrant (30 secondes)
4. **Test des logs** : Vérification de la création des fichiers de log
5. **Test des informations client** : Récupération des infos du compte connecté

## 📊 Logs

### conversations.log
Enregistre toutes les conversations :
```
[2025-12-12T10:30:00.000Z] ENVOYÉ | Moi -> +33123456789: Bonjour !
[2025-12-12T10:30:15.000Z] REÇU | Contact -> Moi: Salut, comment ça va ?
```

### error.log
Enregistre toutes les erreurs :
```
[2025-12-12T10:30:00.000Z] ERROR: Erreur de connexion: timeout
```

## ⚠️ Précautions et limitations

### Risques de bannissement
- **Respectez les limites** : Ne pas envoyer trop de messages rapidement
- **Délais aléatoires** : Implémentés automatiquement
- **Usage personnel** : Utilisez uniquement avec vos propres comptes

### Limitations techniques
- **Connexion Internet** : Nécessaire en permanence
- **Téléphone connecté** : Le téléphone doit rester connecté à Internet
- **Messages texte uniquement** : Pas de support des médias dans cette version
- **Un seul compte** : Une session à la fois

## 🔧 Configuration avancée

### Modification des délais
Dans `index.js`, ligne ~95 :
```javascript
const delay = Math.floor(Math.random() * 2000) + 1000; // 1-3 secondes
```

### Configuration Puppeteer
Les options Puppeteer peuvent être modifiées dans le constructeur de `WhatsAppBot`.

## 🆘 Dépannage

### Problèmes courants

**QR Code ne s'affiche pas**
- Vérifiez votre connexion Internet
- Redémarrez le script

**Échec de connexion**
- Assurez-vous que votre téléphone est connecté
- Vérifiez que WhatsApp Web est autorisé sur votre compte

**Messages non envoyés**
- Vérifiez le format du numéro de téléphone
- Assurez-vous que le contact existe dans votre WhatsApp

**Reconnexion fréquente**
- Vérifiez la stabilité de votre connexion Internet
- Le téléphone doit rester connecté

### Commandes de débogage
```bash
# Voir les logs en temps réel
tail -f conversations.log

# Voir les erreurs
tail -f error.log
```

## 📞 Support

Pour toute question ou problème :
1. Vérifiez les logs d'erreur
2. Consultez la documentation de whatsapp-web.js
3. Testez avec un compte de développement

## 🔄 Prochaines étapes

Selon le PRD, les prochaines améliorations pourraient inclure :
- Intégration avec une IA pour les réponses automatiques
- Support des médias (images, documents)
- Interface web pour la gestion
- API REST pour l'intégration externe

---

**Note** : Ce projet est destiné à des fins de test et d'apprentissage. Respectez les conditions d'utilisation de WhatsApp et utilisez-le de manière responsable.

## 🤖 Configuration du Bot IA

### Configuration de base
Le bot IA est configuré dans `ai-bot-runner.js` avec les options suivantes :

```javascript
const botOptions = {
    autoResponseEnabled: true,        // Activer/désactiver les réponses auto
    responseDelay: {
        min: 2000,  // 2 secondes minimum
        max: 5000   // 5 secondes maximum
    },
    allowedContacts: [               // Liste blanche (vide = tous autorisés)
        // '+33123456789',
        // 'nom_contact'
    ],
    blockedContacts: [               // Liste noire
        // '+33987654321',
        // 'spam_contact'
    ]
};
```

### Personnalisation des réponses
Le comportement de l'IA peut être modifié dans `mistral-ai.js` :
- **Modèle utilisé** : `mistral-small-latest` (économique et rapide)
- **Longueur des réponses** : Maximum 500 tokens
- **Historique** : 10 derniers messages par conversation
- **Température** : 0.7 (équilibre créativité/cohérence)

### Sécurité et limites
- **Délais aléatoires** : 2-5 secondes entre les réponses (réduit à 50% pour les urgences)
- **Filtrage automatique** : Ignore les messages trop courts, les commandes système
- **Gestion d'erreurs** : Réponses de fallback en cas de problème API
- **Nettoyage automatique** : Suppression des logs anciens (7 jours par défaut)

## 🔑 API Mistral

### Configuration
L'API Mistral est configurée avec votre clé dans `ai-bot-runner.js`. La clé est déjà intégrée mais vous pouvez la modifier si nécessaire.

### Modèles disponibles
- `mistral-small-latest` : Rapide et économique (utilisé par défaut)
- `mistral-medium-latest` : Plus puissant mais plus coûteux
- `mistral-large-latest` : Le plus performant

### Coûts approximatifs
- Mistral Small : ~0.002€ pour 1000 tokens
- Réponse moyenne : ~50-100 tokens
- Coût par réponse : ~0.0001-0.0002€

## 📊 Monitoring et statistiques

### Logs détaillés
Le bot IA génère des logs enrichis :
```
[2025-12-12T10:30:00.000Z] AI: Bot WhatsApp AI démarré avec Mistral
[2025-12-12T10:30:15.000Z] REÇU | Contact -> Moi: Bonjour !
[2025-12-12T10:30:20.000Z] AI: Réponse IA envoyée à Contact: "Salut ! Comment ça va ?"
[2025-12-12T10:30:21.000Z] ENVOYÉ | Moi -> Contact: Salut ! Comment ça va ?
```

### Commandes de monitoring
Via WhatsApp, envoyez :
- `/status` : État actuel et statistiques de base
- `/stats` : Statistiques détaillées d'utilisation
- `/help` : Liste complète des commandes

### Métriques suivies
- Messages reçus vs réponses générées
- Taux de succès des appels API
- Temps de réponse moyen
- Erreurs et leur fréquence

## 🚨 Dépannage IA

### Problèmes courants

**L'IA ne répond pas**
- Vérifiez que `autoResponseEnabled` est `true`
- Vérifiez les listes de contacts autorisés/bloqués
- Consultez `error.log` pour les erreurs API

**Réponses incohérentes**
- L'historique peut être corrompu, redémarrez le bot
- Vérifiez que `conversations.log` est lisible

**Erreurs API Mistral**
- Vérifiez votre clé API Mistral
- Vérifiez votre quota/crédit Mistral
- Testez avec `npm run test-mistral`

**Réponses trop lentes**
- Réduisez `responseDelay.max` dans la configuration
- Changez pour un modèle plus rapide (mistral-small)

### Commandes de debug
```bash
# Test rapide de l'API
npm run test-mistral

# Tests complets de l'IA
npm run test-ai

# Voir les logs en temps réel
tail -f conversations.log

# Voir les erreurs
tail -f error.log
```

## 🔄 Évolutions futures

Selon le PRD, les prochaines améliorations pourraient inclure :
- ✅ **Intégration IA pour réponses automatiques** (TERMINÉ)
- Support des médias (images, documents)
- Interface web pour la gestion
- API REST pour l'intégration externe
- Intégration avec d'autres modèles IA (OpenAI, Claude, etc.)
- Système de plugins pour étendre les fonctionnalités
- Base de données pour un historique plus robuste