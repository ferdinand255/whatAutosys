const WhatsAppBot = require('./index.js');
const MistralAI = require('./mistral-ai.js');
const fs = require('fs');

class WhatsAppAIBot extends WhatsAppBot {
    constructor(mistralApiKey, options = {}) {
        super();
        
        // Configuration de l'IA
        this.mistralAI = new MistralAI(mistralApiKey);
        this.autoResponseEnabled = options.autoResponseEnabled !== false; // Activé par défaut
        this.responseDelay = options.responseDelay || { min: 2000, max: 5000 }; // Délai de réponse en ms
        this.allowedContacts = options.allowedContacts || []; // Liste blanche des contacts (vide = tous)
        this.blockedContacts = options.blockedContacts || []; // Liste noire des contacts
        
        // Configuration pour les groupes
        this.groupsEnabled = options.groupsEnabled !== false; // Activé par défaut
        this.allowedGroups = options.allowedGroups || []; // Liste blanche des groupes (vide = tous)
        this.blockedGroups = options.blockedGroups || []; // Liste noire des groupes
        this.groupResponseRate = options.groupResponseRate || 0.3; // 30% de chance de répondre dans un groupe
        this.groupMentionOnly = options.groupMentionOnly || false; // Répondre seulement si mentionné
        this.groupCooldown = options.groupCooldown || 300000; // 5 minutes entre les réponses dans le même groupe
        
        // Suivi des dernières réponses par groupe
        this.lastGroupResponses = new Map();
        
        // Horodatage de démarrage pour filtrer les nouveaux messages
        this.startTime = null;
        this.botReady = false;
        
        // Statistiques
        this.stats = {
            messagesReceived: 0,
            responsesGenerated: 0,
            errors: 0,
            oldMessagesIgnored: 0
        };

        console.log('🤖 Bot WhatsApp avec IA Mistral initialisé');
        this.logAI('Bot WhatsApp AI démarré avec Mistral');
    }

    // Gestion améliorée des messages entrants avec IA
    async handleIncomingMessage(message) {
        try {
            this.stats.messagesReceived++;
            
            // NOUVEAU : Vérifier si c'est un message reçu APRÈS le démarrage du bot
            if (!this.isNewMessage(message)) {
                this.stats.oldMessagesIgnored++;
                return;
            }
            
            // Vérifier si les réponses automatiques sont activées
            if (!this.autoResponseEnabled) {
                return;
            }

            // Filtrer les types de messages non supportés
            if (!this.isSupportedMessageType(message)) {
                console.log(`⚠️ Type de message non supporté ignoré: ${message.type}`);
                return;
            }

            // Récupérer les informations du contact et du groupe
            const contactId = message.from;
            const isGroup = contactId.includes('@g.us');
            const authorId = isGroup ? message.author : contactId;
            const contactName = message._data.notifyName || message._data.from || authorId;
            const messageText = message.body;
            
            // Informations du groupe si applicable
            let groupInfo = null;
            if (isGroup) {
                groupInfo = {
                    id: contactId,
                    name: message._data.chat?.name || 'Groupe',
                    author: authorId,
                    authorName: contactName
                };
                console.log(`👥 Message de groupe: ${groupInfo.name} par ${contactName}`);
            }

            // Log du message entrant avec support des groupes
            const messageInfo = {
                timestamp: new Date().toISOString(),
                from: isGroup ? `${groupInfo.name} (${contactName})` : contactName,
                to: 'Moi',
                message: messageText,
                type: 'REÇU',
                isGroup: isGroup,
                groupId: isGroup ? contactId : null,
                authorId: isGroup ? authorId : null
            };
            
            if (isGroup) {
                console.log(`👥 Message de groupe "${groupInfo.name}" par ${contactName}: ${messageText}`);
            } else {
                console.log(`📨 Message privé de ${contactName}: ${messageText}`);
            }
            this.logConversation(messageInfo);

            // Vérifier si c'est une commande de contrôle
            if (messageText.startsWith('/')) {
                console.log('🎛️ Commande de contrôle détectée');
                const handled = await this.handleControlCommand(contactId, messageText);
                if (handled) {
                    console.log('✅ Commande traitée avec succès');
                    return;
                }
            }

            // Vérifications de sécurité (différentes pour groupes et privés)
            if (isGroup) {
                if (!this.shouldProcessGroupMessage(groupInfo, messageText)) {
                    console.log(`⚠️ Message de groupe "${groupInfo.name}" rejeté`);
                    return;
                }
                
                // Générer et envoyer la réponse de groupe
                console.log(`🚀 Traitement du message de groupe "${groupInfo.name}" par ${contactName}: "${messageText}"`);
                await this.generateAndSendGroupResponse(groupInfo, messageText);
            } else {
                if (!this.shouldProcessMessage(contactId, contactName, messageText)) {
                    console.log(`⚠️ Message privé de ${contactName} rejeté par les vérifications de sécurité`);
                    return;
                }

                // Générer et envoyer la réponse privée
                console.log(`🚀 Traitement du message privé de ${contactName}: "${messageText}"`);
                await this.generateAndSendResponse(contactId, contactName, messageText);
            }

        } catch (error) {
            console.error('❌ Erreur traitement message IA:', error);
            this.logError('Erreur traitement message IA: ' + error.message);
            this.stats.errors++;
        }
    }

    // NOUVEAU : Vérifier si le message est nouveau (reçu après le démarrage)
    isNewMessage(message) {
        // Si le bot n'est pas encore prêt, ignorer
        if (!this.botReady || !this.startTime) {
            return false;
        }

        // Obtenir l'horodatage du message
        const messageTimestamp = new Date(message.timestamp * 1000);
        
        // Vérifier si le message a été reçu après le démarrage du bot
        const isNew = messageTimestamp >= this.startTime;
        
        if (!isNew) {
            const contact = message._data.notifyName || message.from;
            console.log(`⏭️ Message ancien ignoré de ${contact} (${messageTimestamp.toLocaleString()}) - Antérieur au démarrage`);
        } else {
            const contact = message._data.notifyName || message.from;
            console.log(`🆕 Nouveau message détecté de ${contact} (${messageTimestamp.toLocaleString()})`);
        }
        
        return isNew;
    }

    // Vérifier si le type de message est supporté
    isSupportedMessageType(message) {
        const supportedTypes = ['chat', 'text'];
        
        // Ignorer les stickers, images, vidéos, audios, etc.
        if (message.type === 'sticker') {
            console.log('🎭 Sticker ignoré');
            return false;
        }
        
        if (message.type === 'image') {
            console.log('🖼️ Image ignorée');
            return false;
        }
        
        if (message.type === 'video') {
            console.log('🎥 Vidéo ignorée');
            return false;
        }
        
        if (message.type === 'audio' || message.type === 'ptt') {
            console.log('🎵 Audio/Vocal ignoré');
            return false;
        }
        
        if (message.type === 'document') {
            console.log('📄 Document ignoré');
            return false;
        }
        
        // Vérifier si le message a du texte
        if (!message.body || message.body.trim().length === 0) {
            console.log('📝 Message sans texte ignoré');
            return false;
        }
        
        return true;
    }

    // Vérifier si un message de groupe doit être traité
    shouldProcessGroupMessage(groupInfo, messageText) {
        // Vérifier si les groupes sont activés
        if (!this.groupsEnabled) {
            console.log('❌ Réponses dans les groupes désactivées');
            return false;
        }

        // Ignorer les messages vides
        if (!messageText || messageText.trim().length === 0) {
            console.log('❌ Message de groupe vide');
            return false;
        }

        // Vérifier la liste blanche des groupes (si définie)
        if (this.allowedGroups.length > 0) {
            const isAllowed = this.allowedGroups.some(allowed => 
                groupInfo.id.includes(allowed) || groupInfo.name.toLowerCase().includes(allowed.toLowerCase())
            );
            if (!isAllowed) {
                console.log(`⚪ Groupe "${groupInfo.name}" non autorisé pour les réponses automatiques`);
                return false;
            }
        }

        // Vérifier la liste noire des groupes
        if (this.blockedGroups.length > 0) {
            const isBlocked = this.blockedGroups.some(blocked => 
                groupInfo.id.includes(blocked) || groupInfo.name.toLowerCase().includes(blocked.toLowerCase())
            );
            if (isBlocked) {
                console.log(`🚫 Groupe "${groupInfo.name}" bloqué pour les réponses automatiques`);
                return false;
            }
        }

        // Vérifier le cooldown (éviter de spammer le groupe)
        const now = Date.now();
        const lastResponse = this.lastGroupResponses.get(groupInfo.id);
        if (lastResponse && (now - lastResponse) < this.groupCooldown) {
            const remainingTime = Math.ceil((this.groupCooldown - (now - lastResponse)) / 1000);
            console.log(`⏰ Cooldown actif pour "${groupInfo.name}" (${remainingTime}s restantes)`);
            return false;
        }

        // Si mode "mention seulement", vérifier si le bot est mentionné
        if (this.groupMentionOnly) {
            const isMentioned = this.isBotMentioned(messageText);
            if (!isMentioned) {
                console.log('👤 Bot non mentionné dans le message de groupe');
                return false;
            }
        }

        // Probabilité de réponse (éviter de répondre à tous les messages)
        const shouldRespond = Math.random() < this.groupResponseRate;
        if (!shouldRespond) {
            console.log(`🎲 Probabilité de réponse non atteinte (${Math.round(this.groupResponseRate * 100)}%)`);
            return false;
        }

        // Utiliser la logique Mistral pour déterminer si on doit répondre
        const mistralShouldRespond = this.mistralAI.shouldRespond(messageText, groupInfo.authorName);
        if (!mistralShouldRespond) {
            console.log('🤖 Mistral AI recommande de ne pas répondre');
            return false;
        }

        console.log('✅ Message de groupe validé pour réponse');
        return true;
    }

    // Vérifier si le bot est mentionné dans le message
    isBotMentioned(messageText) {
        const botKeywords = ['bot', 'assistant', 'ia', 'ai', '@'];
        const lowerMessage = messageText.toLowerCase();
        
        return botKeywords.some(keyword => lowerMessage.includes(keyword));
    }

    // Générer et envoyer une réponse dans un groupe
    async generateAndSendGroupResponse(groupInfo, messageText) {
        try {
            console.log(`🤖 Génération de réponse de groupe pour "${groupInfo.name}"...`);
            
            // Marquer le temps de réponse pour le cooldown
            this.lastGroupResponses.set(groupInfo.id, Date.now());
            
            // Analyser l'urgence du message
            const urgencyAnalysis = this.mistralAI.analyzeMessageUrgency(messageText);
            console.log(`📊 Analyse groupe: priorité ${urgencyAnalysis.priority}, question: ${urgencyAnalysis.isQuestion}`);

            // Générer la réponse avec contexte de groupe
            const aiResponse = await this.mistralAI.generateGroupResponse(
                groupInfo.id, 
                groupInfo.authorName, 
                messageText,
                groupInfo.name
            );
            
            if (!aiResponse) {
                console.log('⚠️ Aucune réponse générée par l\'IA pour le groupe');
                return;
            }

            // Délai plus court pour les groupes (plus réactif)
            let delay = Math.floor(Math.random() * (this.responseDelay.max - this.responseDelay.min)) + this.responseDelay.min;
            delay = Math.floor(delay * 0.7); // 30% plus rapide pour les groupes
            
            if (urgencyAnalysis.isUrgent) {
                delay = Math.floor(delay * 0.5);
            }

            console.log(`⏱️ Attente de ${Math.floor(delay/1000)}s avant réponse de groupe...`);
            await this.sleep(delay);

            // Envoyer la réponse au groupe
            console.log('🔍 Envoi de la réponse au groupe...');
            const success = await this.sendMessage(groupInfo.id, aiResponse);
            
            if (success) {
                this.stats.responsesGenerated++;
                this.logAI(`Réponse IA envoyée au groupe "${groupInfo.name}": "${aiResponse}"`);
                console.log(`✅ Réponse automatique envoyée au groupe "${groupInfo.name}"`);
            } else {
                console.log(`❌ Échec envoi réponse automatique au groupe "${groupInfo.name}"`);
            }

        } catch (error) {
            console.error('❌ Erreur génération/envoi réponse de groupe:', error);
            this.logError('Erreur génération réponse groupe IA: ' + error.message);
            this.stats.errors++;
        }
    }

    // Vérifier si le message doit être traité
    shouldProcessMessage(contactId, contactName, messageText) {
        // Ignorer les messages vides
        if (!messageText || messageText.trim().length === 0) {
            return false;
        }

        // Vérifier la liste blanche (si définie)
        if (this.allowedContacts.length > 0) {
            const isAllowed = this.allowedContacts.some(allowed => 
                contactId.includes(allowed) || contactName.toLowerCase().includes(allowed.toLowerCase())
            );
            if (!isAllowed) {
                console.log(`⚪ Contact ${contactName} non autorisé pour les réponses automatiques`);
                return false;
            }
        }

        // Vérifier la liste noire
        if (this.blockedContacts.length > 0) {
            const isBlocked = this.blockedContacts.some(blocked => 
                contactId.includes(blocked) || contactName.toLowerCase().includes(blocked.toLowerCase())
            );
            if (isBlocked) {
                console.log(`🚫 Contact ${contactName} bloqué pour les réponses automatiques`);
                return false;
            }
        }

        // Utiliser la logique Mistral pour déterminer si on doit répondre
        return this.mistralAI.shouldRespond(messageText, contactName);
    }

    // Générer et envoyer une réponse automatique
    async generateAndSendResponse(contactId, contactName, messageText) {
        try {
            console.log(`🤖 Génération de réponse automatique pour ${contactName}...`);
            
            // Analyser l'urgence du message
            const urgencyAnalysis = this.mistralAI.analyzeMessageUrgency(messageText);
            console.log(`📊 Analyse: priorité ${urgencyAnalysis.priority}, question: ${urgencyAnalysis.isQuestion}`);

            // Générer la réponse avec Mistral AI
            const aiResponse = await this.mistralAI.generateResponse(contactId, contactName, messageText);
            
            if (!aiResponse) {
                console.log('⚠️ Aucune réponse générée par l\'IA');
                return;
            }

            // Calculer le délai de réponse (plus court pour les messages urgents)
            let delay = Math.floor(Math.random() * (this.responseDelay.max - this.responseDelay.min)) + this.responseDelay.min;
            
            if (urgencyAnalysis.isUrgent) {
                delay = Math.floor(delay * 0.5); // Réponse plus rapide pour les urgences
            }

            console.log(`⏱️ Attente de ${Math.floor(delay/1000)}s avant réponse...`);
            await this.sleep(delay);

            // Envoyer la réponse
            const success = await this.sendMessage(contactId, aiResponse);
            
            if (success) {
                this.stats.responsesGenerated++;
                this.logAI(`Réponse IA envoyée à ${contactName}: "${aiResponse}"`);
                console.log(`✅ Réponse automatique envoyée à ${contactName}`);
            } else {
                console.log(`❌ Échec envoi réponse automatique à ${contactName}`);
            }

        } catch (error) {
            console.error('❌ Erreur génération/envoi réponse:', error);
            this.logError('Erreur génération réponse IA: ' + error.message);
            this.stats.errors++;
        }
    }

    // Commandes de contrôle via WhatsApp
    async handleControlCommand(contactId, command) {
        const commands = {
            '/status': () => this.getStatusMessage(),
            '/stats': () => this.getStatsMessage(),
            '/help': () => this.getHelpMessage(),
            '/stop': () => this.toggleAutoResponse(false),
            '/start': () => this.toggleAutoResponse(true)
        };

        const response = commands[command.toLowerCase()];
        if (response) {
            const message = await response();
            await this.sendMessage(contactId, message);
            return true;
        }
        return false;
    }

    // Messages de statut et contrôle
    async getStatusMessage() {
        const clientInfo = await this.getClientInfo();
        const mistralStats = this.mistralAI.getUsageStats();
        
        return `🤖 Status Bot WhatsApp IA

📱 Compte: ${clientInfo?.name || 'Inconnu'}
🔄 Réponses auto: ${this.autoResponseEnabled ? '✅ Activées' : '❌ Désactivées'}
📊 Messages reçus: ${this.stats.messagesReceived}
🤖 Réponses générées: ${this.stats.responsesGenerated}
❌ Erreurs: ${this.stats.errors}
📈 Taux de réponse: ${mistralStats.responseRate}%

Commandes: /help pour l'aide`;
    }

    async getStatsMessage() {
        const mistralStats = this.mistralAI.getUsageStats();
        
        return `📊 Statistiques détaillées

📨 Messages totaux: ${mistralStats.totalMessages}
🤖 Réponses automatiques: ${mistralStats.autoResponses}
📈 Taux de réponse: ${mistralStats.responseRate}%
⚡ Session actuelle:
  - Reçus: ${this.stats.messagesReceived}
  - Générés: ${this.stats.responsesGenerated}
  - Anciens ignorés: ${this.stats.oldMessagesIgnored}
  - Erreurs: ${this.stats.errors}
🕐 Démarrage: ${this.startTime ? this.startTime.toLocaleString() : 'Non défini'}`;
    }

    getHelpMessage() {
        return `🆘 Commandes disponibles

/status - État du bot
/stats - Statistiques détaillées
/stop - Désactiver réponses auto
/start - Activer réponses auto
/help - Cette aide

🤖 Le bot utilise Mistral AI pour générer des réponses contextuelles basées sur l'historique de conversation.`;
    }

    async toggleAutoResponse(enabled) {
        this.autoResponseEnabled = enabled;
        this.logAI(`Réponses automatiques ${enabled ? 'activées' : 'désactivées'}`);
        return `🤖 Réponses automatiques ${enabled ? '✅ activées' : '❌ désactivées'}`;
    }

    // Logging spécialisé pour l'IA
    logAI(message) {
        const timestamp = new Date().toISOString();
        const logEntry = `[${timestamp}] AI: ${message}\n`;
        console.log(`🤖 ${message}`);
        fs.appendFileSync('conversations.log', logEntry);
    }

    // Enregistrer les conversations (copié du parent pour éviter les erreurs)
    logConversation(messageInfo) {
        const logEntry = `[${messageInfo.timestamp}] ${messageInfo.type} | ${messageInfo.from} -> ${messageInfo.to}: ${messageInfo.message}\n`;
        fs.appendFileSync('conversations.log', logEntry);
    }

    // Méthode de démarrage avec configuration IA
    async startWithAI(options = {}) {
        console.log('🚀 Démarrage du bot WhatsApp avec IA Mistral...');
        
        // Marquer l'heure de démarrage AVANT la connexion
        this.startTime = new Date();
        console.log(`🕐 Heure de démarrage enregistrée: ${this.startTime.toLocaleString()}`);
        console.log('🎯 Seuls les messages reçus APRÈS cette heure déclencheront des réponses automatiques');
        
        // Configuration des options
        if (options.allowedContacts) {
            this.allowedContacts = options.allowedContacts;
            console.log(`✅ Liste blanche: ${options.allowedContacts.length} contacts autorisés`);
        }
        
        if (options.blockedContacts) {
            this.blockedContacts = options.blockedContacts;
            console.log(`🚫 Liste noire: ${options.blockedContacts.length} contacts bloqués`);
        }

        // Nettoyage de l'historique ancien
        this.mistralAI.cleanOldHistory(7); // Garder 7 jours d'historique

        // Surcharger l'événement ready pour marquer quand le bot est opérationnel
        this.client.on('ready', () => {
            this.botReady = true;
            console.log('✅ WhatsApp Web connecté et prêt !');
            console.log('🤖 Le bot IA est maintenant opérationnel');
            console.log('📨 En attente de NOUVEAUX messages...');
            this.logAI(`Bot prêt - Filtrage actif depuis: ${this.startTime.toISOString()}`);
        });

        // Démarrer le bot WhatsApp
        await this.start();
    }

    // Arrêt avec statistiques finales
    async stopWithStats() {
        console.log('\n📊 Statistiques finales:');
        console.log(`📨 Messages reçus: ${this.stats.messagesReceived}`);
        console.log(`🤖 Réponses générées: ${this.stats.responsesGenerated}`);
        console.log(`⏭️ Messages anciens ignorés: ${this.stats.oldMessagesIgnored}`);
        console.log(`❌ Erreurs: ${this.stats.errors}`);
        
        const newMessages = this.stats.messagesReceived - this.stats.oldMessagesIgnored;
        if (newMessages > 0) {
            const successRate = ((this.stats.responsesGenerated / newMessages) * 100).toFixed(1);
            console.log(`📈 Taux de réponse (nouveaux messages): ${successRate}%`);
        }
        
        console.log(`🕐 Session active depuis: ${this.startTime ? this.startTime.toLocaleString() : 'Inconnu'}`);
        
        if (this.stats.oldMessagesIgnored > 0) {
            console.log(`✅ Filtrage efficace: ${this.stats.oldMessagesIgnored} anciens messages ignorés`);
        }

        this.logAI('Arrêt du bot WhatsApp IA');
        await this.stop();
    }
}

module.exports = WhatsAppAIBot;