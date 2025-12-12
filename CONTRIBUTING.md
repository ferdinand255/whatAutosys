# 🤝 Guide de Contribution

Merci de votre intérêt pour contribuer à WhatsApp AI Bot ! Voici comment vous pouvez aider à améliorer le projet.

## 🚀 Comment Contribuer

### 1. Fork et Clone
```bash
git clone https://github.com/votre-username/whatAutosys.git
cd whatAutosys
npm install
```

### 2. Créer une Branche
```bash
git checkout -b feature/nouvelle-fonctionnalite
# ou
git checkout -b fix/correction-bug
```

### 3. Développer et Tester
```bash
# Tester les fonctionnalités de base
npm run test-mistral
npm run test-groups
npm run test-style

# Tester en mode debug
npm run start-debug
```

### 4. Commit et Push
```bash
git add .
git commit -m "feat: ajouter nouvelle fonctionnalité"
git push origin feature/nouvelle-fonctionnalite
```

### 5. Créer une Pull Request
Ouvrez une PR avec une description détaillée des changements.

## 📋 Types de Contributions

### 🐛 Corrections de Bugs
- Identifier et corriger les bugs
- Améliorer la gestion d'erreurs
- Optimiser les performances

### ✨ Nouvelles Fonctionnalités
- Support de nouveaux types de médias
- Intégration d'autres modèles IA
- Nouvelles commandes de contrôle
- Interface web de gestion

### 📚 Documentation
- Améliorer le README
- Ajouter des exemples d'utilisation
- Créer des tutoriels vidéo

### 🧪 Tests
- Ajouter des tests unitaires
- Créer des scénarios de test
- Améliorer la couverture de code

## 🎯 Priorités Actuelles

1. **Support Multi-Langues** : Réponses en plusieurs langues
2. **Interface Web** : Dashboard de gestion du bot
3. **Base de Données** : Stockage persistant des conversations
4. **Plugins** : Système d'extensions modulaires
5. **Docker** : Containerisation du projet

## 📝 Standards de Code

### Style de Code
- Utiliser ESLint et Prettier
- Noms de variables en français pour la cohérence
- Commentaires explicatifs pour la logique complexe

### Structure des Commits
```
type(scope): description courte

Description détaillée si nécessaire

Fixes #123
```

Types : `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

### Tests Requis
- Tous les nouveaux features doivent avoir des tests
- Les corrections de bugs doivent inclure des tests de régression
- Taux de couverture minimum : 80%

## 🔍 Processus de Review

1. **Vérification automatique** : Tests CI/CD
2. **Review de code** : Au moins 1 approbation requise
3. **Test manuel** : Vérification du fonctionnement
4. **Merge** : Squash and merge préféré

## 💡 Idées de Contribution

### Faciles (Débutants)
- Améliorer les messages d'erreur
- Ajouter des emojis dans les logs
- Corriger les fautes de frappe
- Améliorer la documentation

### Moyennes
- Ajouter de nouveaux tests
- Optimiser les performances
- Améliorer l'interface utilisateur
- Ajouter des configurations

### Avancées
- Intégrer de nouveaux modèles IA
- Créer une interface web
- Implémenter la persistance des données
- Ajouter le support multi-comptes

## 🆘 Besoin d'Aide ?

- 📧 **Email** : ferdinand255@example.com
- 💬 **Issues** : [GitHub Issues](https://github.com/ferdinand255/whatAutosys/issues)
- 📖 **Wiki** : [Documentation complète](https://github.com/ferdinand255/whatAutosys/wiki)

## 🏆 Contributeurs

Merci à tous les contributeurs qui rendent ce projet possible !

<!-- Sera automatiquement mis à jour -->
<a href="https://github.com/ferdinand255/whatAutosys/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=ferdinand255/whatAutosys" />
</a>

---

**Note** : En contribuant, vous acceptez que vos contributions soient sous licence MIT.