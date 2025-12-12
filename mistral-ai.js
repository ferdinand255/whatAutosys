const axios = require('axios');
const fs = require('fs');

class MistralAI {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseURL = 'https://api.mistral.ai/v1';
        this.model = 'mistral-small-latest'; // Modèle économique et efficace
        this.conversationHistory = new Map(); // Stockage des historiques par contact
        this.maxHistoryLength = 10; // Nombre maximum de messages dans l'historique
    }

    // Appel à l'API Mistral
    async callMistralAPI(messages) {
        try {
            const response = await axios.post(
                `${this.baseURL}/chat/completions`,
                {
                    model: this.model,
                    messages: messages,
                    max_tokens: 500,
                    temperature: 0.7,
                    top_p: 0.9
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return response.data.choices[0].message.content;
        } catch (error) {
            console.error('Erreur API Mistral:', error.response?.data || error.message);
            throw new Error(`Erreur Mistral AI: ${error.response?.data?.error?.message || error.message}`);
        }
    }

    // Lire l'historique des conversations depuis le fichier log
    readConversationHistory(contactId, limit = 15) {
        try {
            if (!fs.existsSync('conversations.log')) {
                return [];
            }

            const logContent = fs.readFileSync('conversations.log', 'utf8');
            const lines = logContent.split('\n').filter(line => line.trim());
            
            // Extraire le numéro de téléphone du contactId pour une meilleure correspondance
            const phoneNumber = contactId.replace('@c.us', '').replace('@g.us', '');
            
            // Filtrer les messages pour ce contact spécifique avec une logique améliorée
            const contactMessages = lines
                .filter(line => {
                    // Rechercher les messages de/vers ce contact avec plusieurs critères
                    return line.includes(contactId) || 
                           line.includes(phoneNumber) ||
                           (line.includes('REÇU') && (line.includes(contactId) || line.includes(phoneNumber))) ||
                           (line.includes('ENVOYÉ') && (line.includes(contactId) || line.includes(phoneNumber)));
                })
                .slice(-limit) // Prendre les derniers messages
                .map(line => {
                    // Parser le format: [timestamp] TYPE | from -> to: message
                    const match = line.match(/\[(.*?)\] (REÇU|ENVOYÉ|AI) \| (.*?) -> (.*?): (.*)/);
                    if (match) {
                        const [, timestamp, type, from, to, message] = match;
                        return {
                            timestamp,
                            type,
                            from: from.trim(),
                            to: to.trim(),
                            message: message.trim(),
                            isFromUser: type === 'REÇU',
                            isFromBot: type === 'ENVOYÉ' || type === 'AI'
                        };
                    }
                    return null;
                })
                .filter(msg => msg !== null);

            console.log(`📚 Historique trouvé: ${contactMessages.length} messages pour ${contactId}`);
            return contactMessages;
        } catch (error) {
            console.error('Erreur lecture historique:', error);
            return [];
        }
    }

    // Construire le contexte de conversation pour Mistral
    buildConversationContext(contactId, currentMessage) {
        const history = this.readConversationHistory(contactId, this.maxHistoryLength);
        
        // Analyser l'historique pour comprendre le contexte
        const contextAnalysis = this.analyzeConversationContext(history);
        
        // Messages système pour définir le comportement du bot avec adaptation au style
        const systemMessage = {
            role: 'system',
            content: `Tu es un assistant conversationnel qui s'adapte parfaitement au style de communication de ton interlocuteur.

ANALYSE DU STYLE DE COMMUNICATION:
${contextAnalysis.summary}

STYLE À ADOPTER:
- Formalité: ${contextAnalysis.communicationStyle.formality}
- Longueur des messages: ${contextAnalysis.communicationStyle.length}
- Ponctuation: ${contextAnalysis.communicationStyle.punctuation}
- Emojis: ${contextAnalysis.communicationStyle.emojis ? 'utilise des emojis comme l\'utilisateur' : 'évite les emojis'}
- Argot: ${contextAnalysis.communicationStyle.slang ? 'utilise un langage décontracté' : 'reste dans un registre standard'}

${contextAnalysis.recentContext}

RÈGLES CRITIQUES D'ADAPTATION:
1. IMITE LE STYLE: Réponds exactement comme l'utilisateur communique
2. LONGUEUR: Si il écrit court, réponds court. Si il écrit long, réponds plus détaillé
3. TON: Si il est décontracté, sois décontracté. Si il est formel, sois formel
4. PONCTUATION: Adapte ta ponctuation à la sienne
5. EMOJIS: Utilise des emojis seulement si il en utilise
6. VOCABULAIRE: Utilise le même niveau de langage (soutenu, standard, familier)
7. PAS DE SALUTATIONS ROBOTIQUES: Ne dis pas "Salut [nom] !" sauf si c'est son style
8. CONTINUITÉ: Reste dans le contexte de la conversation en cours
9. NATUREL: Réponds comme si tu étais un ami qui a le même style de communication

INTERDICTIONS:
- Ne pas forcer de salutations si ce n'est pas le style de l'utilisateur
- Ne pas être plus formel ou décontracté que l'utilisateur
- Ne pas utiliser d'emojis si l'utilisateur n'en utilise pas
- Ne pas changer brusquement de style au milieu de la conversation

Adapte-toi parfaitement et réponds naturellement dans SON style.`
        };

        // Construire l'historique des messages pour Mistral
        const messages = [systemMessage];

        // Ajouter l'historique récent avec plus de contexte
        history.forEach(msg => {
            if (msg.isFromUser) {
                messages.push({
                    role: 'user',
                    content: msg.message
                });
            } else if (msg.isFromBot) {
                messages.push({
                    role: 'assistant',
                    content: msg.message
                });
            }
        });

        // Ajouter le message actuel
        messages.push({
            role: 'user',
            content: currentMessage
        });

        console.log(`🧠 Contexte construit: ${messages.length - 1} messages d'historique + message actuel`);
        return messages;
    }

    // Analyser le style de communication de l'utilisateur
    analyzeConversationContext(history) {
        if (history.length === 0) {
            return {
                summary: "Première interaction - observer le style de communication.",
                communicationStyle: {
                    formality: "unknown",
                    length: "unknown",
                    punctuation: "unknown",
                    emojis: false,
                    slang: false
                },
                topics: [],
                recentContext: ""
            };
        }

        // Analyser uniquement les messages de l'utilisateur pour comprendre son style
        const userMessages = history.filter(msg => msg.isFromUser);
        const botMessages = history.filter(msg => msg.isFromBot);
        
        // Analyser le style de communication
        const communicationStyle = this.analyzeCommunicationStyle(userMessages);
        
        // Extraire le contexte récent (3 derniers échanges)
        const recentMessages = history.slice(-6); // 3 échanges = 6 messages max
        let recentContext = "";
        
        if (recentMessages.length > 0) {
            recentContext = "Contexte récent de la conversation:\n";
            recentMessages.forEach(msg => {
                const role = msg.isFromUser ? "Utilisateur" : "Assistant";
                recentContext += `${role}: "${msg.message}"\n`;
            });
        }

        // Détecter les sujets en cours
        const topics = this.extractTopics(userMessages);

        return {
            summary: `Style de communication analysé. L'utilisateur ${communicationStyle.description}`,
            communicationStyle,
            topics,
            recentContext,
            userMessageCount: userMessages.length,
            botMessageCount: botMessages.length
        };
    }

    // Analyser le style de communication spécifique de l'utilisateur
    analyzeCommunicationStyle(userMessages) {
        if (userMessages.length === 0) {
            return {
                formality: "unknown",
                length: "unknown",
                punctuation: "unknown",
                emojis: false,
                slang: false,
                description: "communique de manière inconnue (pas assez de données)"
            };
        }

        let totalLength = 0;
        let hasEmojis = false;
        let hasPunctuation = false;
        let hasSlang = false;
        let formalityScore = 0;
        
        const slangWords = ['lol', 'mdr', 'ptdr', 'bg', 'wsh', 'salut', 'coucou', 'cc', 'slt'];
        const formalWords = ['bonjour', 'bonsoir', 'cordialement', 'merci beaucoup', 'je vous', 'pourriez-vous'];
        
        userMessages.forEach(msg => {
            const message = msg.message.toLowerCase();
            totalLength += msg.message.length;
            
            // Détecter les emojis
            if (/[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/u.test(msg.message)) {
                hasEmojis = true;
            }
            
            // Détecter la ponctuation
            if (/[.!?]/.test(msg.message)) {
                hasPunctuation = true;
            }
            
            // Détecter l'argot
            if (slangWords.some(word => message.includes(word))) {
                hasSlang = true;
                formalityScore -= 1;
            }
            
            // Détecter la formalité
            if (formalWords.some(word => message.includes(word))) {
                formalityScore += 1;
            }
        });

        const avgLength = totalLength / userMessages.length;
        
        // Déterminer le niveau de formalité
        let formality = "neutre";
        if (formalityScore > 0) formality = "formel";
        if (formalityScore < 0 || hasSlang) formality = "décontracté";
        
        // Déterminer la longueur des messages
        let length = "moyen";
        if (avgLength < 20) length = "court";
        if (avgLength > 50) length = "long";
        
        // Créer une description du style
        let description = `communique de manière ${formality}`;
        if (length === "court") description += " avec des messages courts";
        if (length === "long") description += " avec des messages détaillés";
        if (hasEmojis) description += ", utilise des emojis";
        if (!hasPunctuation) description += ", peu de ponctuation";
        if (hasSlang) description += ", utilise de l'argot";

        return {
            formality,
            length,
            punctuation: hasPunctuation ? "oui" : "peu",
            emojis: hasEmojis,
            slang: hasSlang,
            avgLength: Math.round(avgLength),
            description
        };
    }

    // Extraire les sujets de conversation
    extractTopics(userMessages) {
        const topics = [];
        const topicKeywords = {
            'travail': ['travail', 'boulot', 'job', 'bureau', 'collègue', 'patron', 'entreprise'],
            'projet': ['projet', 'développement', 'code', 'programmation', 'application'],
            'famille': ['famille', 'enfant', 'parent', 'frère', 'sœur', 'mari', 'femme'],
            'loisirs': ['sport', 'musique', 'film', 'série', 'jeu', 'voyage', 'vacances'],
            'études': ['école', 'université', 'cours', 'examen', 'étude', 'formation']
        };

        userMessages.forEach(msg => {
            const message = msg.message.toLowerCase();
            Object.keys(topicKeywords).forEach(topic => {
                if (topicKeywords[topic].some(keyword => message.includes(keyword))) {
                    if (!topics.includes(topic)) {
                        topics.push(topic);
                    }
                }
            });
        });

        return topics;
    }

    // Générer une réponse automatique
    async generateResponse(contactId, contactName, message) {
        try {
            console.log(`🤖 Génération de réponse pour ${contactName}: "${message}"`);
            
            // Construire le contexte avec l'historique
            const conversationContext = this.buildConversationContext(contactId, message);
            
            // Log du contexte pour debug (optionnel)
            console.log(`📚 Contexte: ${conversationContext.length - 1} messages d'historique`);
            
            // Appeler Mistral AI
            const response = await this.callMistralAPI(conversationContext);
            
            console.log(`✅ Réponse générée: "${response}"`);
            return response;
            
        } catch (error) {
            console.error('Erreur génération réponse:', error);
            
            // Réponse de fallback en cas d'erreur
            const fallbackResponses = [
                "Désolé, je rencontre un petit problème technique. Peux-tu répéter ?",
                "J'ai un souci temporaire, peux-tu me reposer ta question ?",
                "Oups, problème technique de mon côté. Réessaie dans un moment !",
                "Je ne peux pas répondre maintenant, mais je reviens vite !"
            ];
            
            return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
        }
    }

    // Générer une réponse spécifique pour les groupes
    async generateGroupResponse(groupId, authorName, message, groupName) {
        try {
            console.log(`🤖 Génération de réponse de groupe pour ${authorName} dans "${groupName}": "${message}"`);
            
            // Construire le contexte spécifique aux groupes
            const groupContext = this.buildGroupConversationContext(groupId, authorName, message, groupName);
            
            // Log du contexte pour debug
            console.log(`📚 Contexte groupe: ${groupContext.length - 1} messages d'historique`);
            
            // Appeler Mistral AI avec le contexte de groupe
            const response = await this.callMistralAPI(groupContext);
            
            console.log(`✅ Réponse de groupe générée: "${response}"`);
            return response;
            
        } catch (error) {
            console.error('Erreur génération réponse de groupe:', error);
            
            // Réponses de fallback spécifiques aux groupes
            const groupFallbackResponses = [
                "Désolé, petit bug de mon côté 😅",
                "Oups, j'ai raté quelque chose là",
                "Problème technique, je reviens !",
                "Erreur système, désolé 🤖"
            ];
            
            return groupFallbackResponses[Math.floor(Math.random() * groupFallbackResponses.length)];
        }
    }

    // Construire le contexte de conversation pour les groupes
    buildGroupConversationContext(groupId, authorName, currentMessage, groupName) {
        // Lire l'historique du groupe (plus limité que les conversations privées)
        const history = this.readConversationHistory(groupId, 8); // Moins d'historique pour les groupes
        
        // Analyser le contexte du groupe
        const contextAnalysis = this.analyzeGroupContext(history, authorName);
        
        // Messages système spécifiques aux groupes
        const systemMessage = {
            role: 'system',
            content: `Tu es un assistant conversationnel dans un groupe WhatsApp "${groupName}".

CONTEXTE DU GROUPE:
${contextAnalysis.summary}

RÈGLES SPÉCIFIQUES AUX GROUPES:
1. SOIS CONCIS: Messages courts et directs (1-2 phrases max)
2. NATUREL: Réponds comme un membre du groupe, pas comme un bot
3. CONTEXTUEL: Utilise l'historique récent du groupe
4. RESPECTUEUX: Ne monopolise pas la conversation
5. ADAPTATIF: Adapte-toi au style du groupe et de ${authorName}
6. ÉVITE LES SALUTATIONS: Ne dis pas "Salut tout le monde" sauf si c'est naturel
7. RÉACTIF: Réponds au message spécifique, pas de généralités

STYLE À ADOPTER:
${contextAnalysis.groupStyle}

INTERDICTIONS:
- Ne pas faire de longues réponses
- Ne pas dominer la conversation
- Ne pas répéter ce qui vient d'être dit
- Ne pas être trop formel dans un groupe décontracté
- Ne pas utiliser de formules robotiques

Réponds naturellement comme un participant du groupe qui connaît le contexte.`
        };

        // Construire l'historique des messages pour Mistral
        const messages = [systemMessage];

        // Ajouter l'historique récent du groupe (limité)
        history.forEach(msg => {
            if (msg.isFromUser) {
                messages.push({
                    role: 'user',
                    content: `${msg.from}: ${msg.message}`
                });
            } else if (msg.isFromBot) {
                messages.push({
                    role: 'assistant',
                    content: msg.message
                });
            }
        });

        // Ajouter le message actuel
        messages.push({
            role: 'user',
            content: `${authorName}: ${currentMessage}`
        });

        console.log(`🧠 Contexte groupe construit: ${messages.length - 1} messages d'historique + message actuel`);
        return messages;
    }

    // Analyser le contexte spécifique d'un groupe
    analyzeGroupContext(history, currentAuthor) {
        if (history.length === 0) {
            return {
                summary: `Première interaction dans ce groupe avec ${currentAuthor}.`,
                groupStyle: "Style neutre, s'adapter au message reçu.",
                participants: [currentAuthor],
                activity: "faible"
            };
        }

        // Analyser les participants actifs
        const participants = [...new Set(history.map(msg => msg.from))];
        
        // Analyser le style général du groupe
        const groupMessages = history.filter(msg => msg.isFromUser);
        let groupStyle = "Style décontracté de groupe";
        
        if (groupMessages.length > 0) {
            const avgLength = groupMessages.reduce((sum, msg) => sum + msg.message.length, 0) / groupMessages.length;
            const hasEmojis = groupMessages.some(msg => /[\u{1F600}-\u{1F64F}]/u.test(msg.message));
            const hasSlang = groupMessages.some(msg => 
                ['lol', 'mdr', 'ptdr', 'wsh'].some(slang => msg.message.toLowerCase().includes(slang))
            );
            
            if (avgLength < 30) groupStyle += ", messages courts";
            if (hasEmojis) groupStyle += ", avec emojis";
            if (hasSlang) groupStyle += ", langage familier";
        }

        // Analyser l'activité récente
        const recentActivity = history.length > 5 ? "élevée" : "modérée";

        return {
            summary: `Groupe actif avec ${participants.length} participants récents. Activité ${recentActivity}.`,
            groupStyle,
            participants,
            activity: recentActivity
        };
    }

    // Vérifier si un message nécessite une réponse automatique
    shouldRespond(message, contactName) {
        // Ne pas répondre aux messages vides ou très courts
        if (!message || message.trim().length < 1) {
            console.log('❌ Message trop court ou vide');
            return false;
        }

        // Ne pas répondre aux messages qui semblent être des commandes système
        const systemKeywords = ['bot stop', 'bot pause', 'bot arrêt', 'bot désactiver'];
        const lowerMessage = message.toLowerCase();
        
        // Vérification plus stricte pour éviter les faux positifs
        if (systemKeywords.some(keyword => lowerMessage.includes(keyword))) {
            console.log('❌ Commande système détectée');
            return false;
        }

        // Ne pas répondre aux messages qui sont clairement des réponses automatiques
        const autoResponseIndicators = ['message automatique', 'réponse automatique'];
        if (autoResponseIndicators.some(indicator => lowerMessage.includes(indicator))) {
            console.log('❌ Réponse automatique détectée');
            return false;
        }

        // Être plus permissif - répondre à la plupart des messages texte
        console.log('✅ Message valide pour réponse automatique');
        return true;
    }

    // Analyser le sentiment/urgence du message (optionnel)
    analyzeMessageUrgency(message) {
        const urgentKeywords = ['urgent', 'important', 'aide', 'problème', 'erreur', 'bug'];
        const questionKeywords = ['?', 'comment', 'pourquoi', 'quand', 'où', 'qui', 'quoi'];
        
        const lowerMessage = message.toLowerCase();
        
        const isUrgent = urgentKeywords.some(keyword => lowerMessage.includes(keyword));
        const isQuestion = questionKeywords.some(keyword => lowerMessage.includes(keyword));
        
        return {
            isUrgent,
            isQuestion,
            priority: isUrgent ? 'high' : isQuestion ? 'medium' : 'low'
        };
    }

    // Nettoyer l'historique ancien (maintenance)
    cleanOldHistory(daysToKeep = 7) {
        try {
            if (!fs.existsSync('conversations.log')) {
                return;
            }

            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

            const logContent = fs.readFileSync('conversations.log', 'utf8');
            const lines = logContent.split('\n');
            
            const filteredLines = lines.filter(line => {
                if (!line.trim()) return false;
                
                const timestampMatch = line.match(/\[(.*?)\]/);
                if (timestampMatch) {
                    const messageDate = new Date(timestampMatch[1]);
                    return messageDate > cutoffDate;
                }
                return true; // Garder les lignes sans timestamp
            });

            fs.writeFileSync('conversations.log', filteredLines.join('\n'));
            console.log(`🧹 Historique nettoyé: ${lines.length - filteredLines.length} anciennes entrées supprimées`);
            
        } catch (error) {
            console.error('Erreur nettoyage historique:', error);
        }
    }

    // Statistiques d'utilisation
    getUsageStats() {
        try {
            if (!fs.existsSync('conversations.log')) {
                return { totalMessages: 0, autoResponses: 0 };
            }

            const logContent = fs.readFileSync('conversations.log', 'utf8');
            const lines = logContent.split('\n').filter(line => line.trim());
            
            const totalMessages = lines.filter(line => line.includes('REÇU') || line.includes('ENVOYÉ')).length;
            const autoResponses = lines.filter(line => line.includes('ENVOYÉ') && line.includes('Moi')).length;
            
            return {
                totalMessages,
                autoResponses,
                responseRate: totalMessages > 0 ? (autoResponses / totalMessages * 100).toFixed(1) : 0
            };
        } catch (error) {
            console.error('Erreur calcul statistiques:', error);
            return { totalMessages: 0, autoResponses: 0, responseRate: 0 };
        }
    }
}

module.exports = MistralAI;