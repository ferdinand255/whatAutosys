const WhatsAppAIBot = require('./whatsapp-ai-bot.js');

// Configuration
const MISTRAL_API_KEY = 'eT89scNzvQqEvvUAyei4OI9ZK6AL9met';

class DebugBot extends WhatsAppAIBot {
    constructor(mistralApiKey, options = {}) {
        super(mistralApiKey, options);
        console.log('🔍 Mode DEBUG activé - Logs détaillés');
    }

    // Surcharger pour ajouter des logs de debug
    async handleIncomingMessage(message) {
        console.log('\n' + '='.repeat(50));
        console.log('🔍 DEBUG - Nouveau message reçu');
        console.log('='.repeat(50));
        
        try {
            this.stats.messagesReceived++;
            console.log(`📊 Messages reçus total: ${this.stats.messagesReceived}`);
            
            // Debug: Informations du message
            console.log('📋 Informations du message:');
            console.log(`   - ID: ${message.id._serialized}`);
            console.log(`   - From: ${message.from}`);
            console.log(`   - Timestamp: ${message.timestamp}`);
            console.log(`   - Body: "${message.body}"`);
            console.log(`   - Type: ${message.type}`);
            
            // Debug: État du bot
            console.log('🤖 État du bot:');
            console.log(`   - Bot ready: ${this.botReady}`);
            console.log(`   - Start time: ${this.startTime ? this.startTime.toISOString() : 'Non défini'}`);
            console.log(`   - Auto response: ${this.autoResponseEnabled}`);
            
            // NOUVEAU : Vérifier si c'est un message reçu APRÈS le démarrage du bot
            console.log('🕐 Vérification temporelle:');
            if (!this.isNewMessage(message)) {
                this.stats.oldMessagesIgnored++;
                console.log('❌ Message ignoré (ancien)');
                return;
            }
            console.log('✅ Message nouveau - Traitement en cours');
            
            // Vérifier si les réponses automatiques sont activées
            if (!this.autoResponseEnabled) {
                console.log('❌ Réponses automatiques désactivées');
                return;
            }
            console.log('✅ Réponses automatiques activées');

            // Récupérer les informations du contact
            const contactId = message.from;
            const contactName = message._data.notifyName || message._data.from || contactId;
            const messageText = message.body;

            console.log('👤 Informations contact:');
            console.log(`   - ID: ${contactId}`);
            console.log(`   - Nom: ${contactName}`);
            console.log(`   - Message: "${messageText}"`);

            // Log du message entrant
            const messageInfo = {
                timestamp: new Date().toISOString(),
                from: contactName,
                to: 'Moi',
                message: messageText,
                type: 'REÇU'
            };
            console.log(`📨 Message reçu de ${contactName}: ${messageText}`);
            this.logConversation(messageInfo);

            // Vérifier si c'est une commande de contrôle
            if (messageText.startsWith('/')) {
                console.log('🎛️ Commande de contrôle détectée');
                const handled = await this.handleControlCommand(contactId, messageText);
                if (handled) {
                    console.log('✅ Commande traitée avec succès');
                    return;
                } else {
                    console.log('❌ Commande non reconnue');
                }
            }

            // Vérifications de sécurité
            console.log('🔒 Vérifications de sécurité:');
            if (!this.shouldProcessMessage(contactId, contactName, messageText)) {
                console.log('❌ Message rejeté par les vérifications de sécurité');
                return;
            }
            console.log('✅ Vérifications de sécurité passées');

            // Générer et envoyer la réponse automatique
            console.log('🚀 Génération de réponse automatique...');
            await this.generateAndSendResponse(contactId, contactName, messageText);

        } catch (error) {
            console.error('❌ Erreur traitement message IA:', error);
            this.logError('Erreur traitement message IA: ' + error.message);
            this.stats.errors++;
        }
        
        console.log('='.repeat(50));
        console.log('🔍 DEBUG - Fin du traitement\n');
    }

    // Debug pour shouldProcessMessage
    shouldProcessMessage(contactId, contactName, messageText) {
        console.log('🔍 shouldProcessMessage - Début des vérifications');
        
        // Ignorer les messages vides
        if (!messageText || messageText.trim().length === 0) {
            console.log('❌ Message vide ou sans contenu');
            return false;
        }
        console.log('✅ Message non vide');

        // Vérifier la liste blanche (si définie)
        if (this.allowedContacts.length > 0) {
            console.log(`🔍 Vérification liste blanche (${this.allowedContacts.length} contacts)`);
            const isAllowed = this.allowedContacts.some(allowed => 
                contactId.includes(allowed) || contactName.toLowerCase().includes(allowed.toLowerCase())
            );
            if (!isAllowed) {
                console.log(`❌ Contact ${contactName} non autorisé pour les réponses automatiques`);
                return false;
            }
            console.log('✅ Contact autorisé par la liste blanche');
        } else {
            console.log('✅ Pas de liste blanche - Tous contacts autorisés');
        }

        // Vérifier la liste noire
        if (this.blockedContacts.length > 0) {
            console.log(`🔍 Vérification liste noire (${this.blockedContacts.length} contacts)`);
            const isBlocked = this.blockedContacts.some(blocked => 
                contactId.includes(blocked) || contactName.toLowerCase().includes(blocked.toLowerCase())
            );
            if (isBlocked) {
                console.log(`❌ Contact ${contactName} bloqué pour les réponses automatiques`);
                return false;
            }
            console.log('✅ Contact non bloqué');
        } else {
            console.log('✅ Pas de liste noire');
        }

        // Utiliser la logique Mistral pour déterminer si on doit répondre
        console.log('🔍 Vérification logique Mistral...');
        const shouldRespond = this.mistralAI.shouldRespond(messageText, contactName);
        console.log(`${shouldRespond ? '✅' : '❌'} Mistral shouldRespond: ${shouldRespond}`);
        
        return shouldRespond;
    }

    // Debug pour generateAndSendResponse
    async generateAndSendResponse(contactId, contactName, messageText) {
        try {
            console.log(`🔍 generateAndSendResponse - Début pour ${contactName}`);
            console.log(`🤖 Génération de réponse automatique pour ${contactName}...`);
            
            // Analyser l'urgence du message
            const urgencyAnalysis = this.mistralAI.analyzeMessageUrgency(messageText);
            console.log(`📊 Analyse: priorité ${urgencyAnalysis.priority}, question: ${urgencyAnalysis.isQuestion}`);

            // Générer la réponse avec Mistral AI
            console.log('🔍 Appel à Mistral AI...');
            const aiResponse = await this.mistralAI.generateResponse(contactId, contactName, messageText);
            console.log(`🔍 Réponse Mistral reçue: "${aiResponse}"`);
            
            if (!aiResponse) {
                console.log('❌ Aucune réponse générée par l\'IA');
                return;
            }

            // Calculer le délai de réponse
            let delay = Math.floor(Math.random() * (this.responseDelay.max - this.responseDelay.min)) + this.responseDelay.min;
            
            if (urgencyAnalysis.isUrgent) {
                delay = Math.floor(delay * 0.5);
            }

            console.log(`⏱️ Attente de ${Math.floor(delay/1000)}s avant réponse...`);
            await this.sleep(delay);

            // Envoyer la réponse
            console.log('🔍 Envoi de la réponse...');
            const success = await this.sendMessage(contactId, aiResponse);
            console.log(`🔍 Résultat envoi: ${success}`);
            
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
}

async function main() {
    console.log('🔍 Démarrage du Bot WhatsApp en MODE DEBUG');
    console.log('==========================================\n');
    
    const debugBot = new DebugBot(MISTRAL_API_KEY, {
        autoResponseEnabled: true,
        responseDelay: { min: 1000, max: 2000 }, // Plus rapide pour le debug
        allowedContacts: [],
        blockedContacts: []
    });
    
    // Gestion de l'arrêt propre
    process.on('SIGINT', async () => {
        console.log('\n🛑 Arrêt du bot debug...');
        await debugBot.stopWithStats();
        process.exit(0);
    });

    try {
        await debugBot.startWithAI({});
        console.log('\n🔍 Bot DEBUG démarré - Envoyez un message pour voir les logs détaillés');
        
    } catch (error) {
        console.error('❌ Erreur lors du démarrage:', error);
        process.exit(1);
    }
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = DebugBot;