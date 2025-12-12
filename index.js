const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');

class WhatsAppBot {
    constructor() {
        this.client = new Client({
            authStrategy: new LocalAuth({
                clientId: "whatsapp-automation-test"
            }),
            puppeteer: {
                headless: false,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--disable-gpu'
                ]
            }
        });

        this.isReady = false;
        this.setupEventHandlers();
        this.ensureLogFiles();
    }

    // Créer les fichiers de log s'ils n'existent pas
    ensureLogFiles() {
        const logFiles = ['conversations.log', 'error.log'];
        logFiles.forEach(file => {
            if (!fs.existsSync(file)) {
                fs.writeFileSync(file, '');
                this.log(`Fichier ${file} créé.`);
            }
        });
    }

    // Configuration des gestionnaires d'événements
    setupEventHandlers() {
        // Génération du QR code
        this.client.on('qr', (qr) => {
            console.log('\n🔗 QR Code généré ! Scannez-le avec votre téléphone WhatsApp :');
            qrcode.generate(qr, { small: true });
            this.log('QR Code généré pour la connexion');
        });

        // Connexion réussie
        this.client.on('ready', () => {
            console.log('✅ WhatsApp Web est connecté et prêt !');
            this.isReady = true;
            this.log('Connexion WhatsApp Web établie avec succès');
        });

        // Authentification réussie
        this.client.on('authenticated', () => {
            console.log('🔐 Authentification réussie !');
            this.log('Authentification WhatsApp réussie');
        });

        // Échec d'authentification
        this.client.on('auth_failure', (msg) => {
            console.error('❌ Échec d\'authentification:', msg);
            this.logError('Échec d\'authentification: ' + msg);
        });

        // Déconnexion
        this.client.on('disconnected', (reason) => {
            console.log('🔌 Déconnecté de WhatsApp Web. Raison:', reason);
            this.log('Déconnexion WhatsApp: ' + reason);
            this.isReady = false;
            
            // Tentative de reconnexion automatique
            setTimeout(() => {
                console.log('🔄 Tentative de reconnexion...');
                this.reconnect();
            }, 5000);
        });

        // Réception de messages
        this.client.on('message', async (message) => {
            await this.handleIncomingMessage(message);
        });

        // Gestion des erreurs
        this.client.on('error', (error) => {
            console.error('❌ Erreur WhatsApp:', error);
            this.logError('Erreur WhatsApp: ' + error.message);
        });
    }

    // Gestion des messages entrants
    async handleIncomingMessage(message) {
        try {
            // Utiliser les données directement disponibles pour éviter les erreurs d'API
            const contactName = message._data.notifyName || message._data.from || message.from;
            
            const messageInfo = {
                timestamp: new Date().toISOString(),
                from: contactName,
                to: 'Moi',
                message: message.body,
                type: 'REÇU'
            };

            console.log(`📨 Message reçu de ${messageInfo.from}: ${message.body}`);
            this.logConversation(messageInfo);

        } catch (error) {
            console.error('Erreur lors du traitement du message entrant:', error);
            this.logError('Erreur traitement message entrant: ' + error.message);
        }
    }

    // Envoyer un message
    async sendMessage(phoneNumber, message) {
        if (!this.isReady) {
            console.log('❌ WhatsApp n\'est pas encore prêt. Veuillez attendre la connexion.');
            return false;
        }

        try {
            // Formatage du numéro de téléphone
            const chatId = phoneNumber.includes('@c.us') ? phoneNumber : `${phoneNumber}@c.us`;
            
            // Délai aléatoire pour éviter la détection (1-3 secondes)
            const delay = Math.floor(Math.random() * 2000) + 1000;
            await this.sleep(delay);

            await this.client.sendMessage(chatId, message);
            
            const messageInfo = {
                timestamp: new Date().toISOString(),
                from: 'Moi',
                to: phoneNumber,
                message: message,
                type: 'ENVOYÉ'
            };

            console.log(`📤 Message envoyé à ${phoneNumber}: ${message}`);
            this.logConversation(messageInfo);
            return true;

        } catch (error) {
            console.error('❌ Erreur lors de l\'envoi du message:', error);
            this.logError('Erreur envoi message: ' + error.message);
            return false;
        }
    }

    // Fonction utilitaire pour les délais
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Reconnexion automatique
    async reconnect() {
        try {
            console.log('🔄 Reconnexion en cours...');
            this.log('Tentative de reconnexion automatique');
            await this.client.initialize();
        } catch (error) {
            console.error('❌ Erreur lors de la reconnexion:', error);
            this.logError('Erreur reconnexion: ' + error.message);
            
            // Nouvelle tentative dans 10 secondes
            setTimeout(() => {
                this.reconnect();
            }, 10000);
        }
    }

    // Enregistrer les conversations
    logConversation(messageInfo) {
        const logEntry = `[${messageInfo.timestamp}] ${messageInfo.type} | ${messageInfo.from} -> ${messageInfo.to}: ${messageInfo.message}\n`;
        fs.appendFileSync('conversations.log', logEntry);
    }

    // Enregistrer les logs généraux
    log(message) {
        const timestamp = new Date().toISOString();
        const logEntry = `[${timestamp}] INFO: ${message}\n`;
        console.log(`ℹ️  ${message}`);
        fs.appendFileSync('conversations.log', logEntry);
    }

    // Enregistrer les erreurs
    logError(error) {
        const timestamp = new Date().toISOString();
        const logEntry = `[${timestamp}] ERROR: ${error}\n`;
        fs.appendFileSync('error.log', logEntry);
    }

    // Démarrer le bot
    async start() {
        try {
            console.log('🚀 Démarrage du bot WhatsApp...');
            this.log('Démarrage du bot WhatsApp');
            await this.client.initialize();
        } catch (error) {
            console.error('❌ Erreur lors du démarrage:', error);
            this.logError('Erreur démarrage: ' + error.message);
        }
    }

    // Arrêter le bot
    async stop() {
        try {
            console.log('🛑 Arrêt du bot WhatsApp...');
            this.log('Arrêt du bot WhatsApp');
            await this.client.destroy();
        } catch (error) {
            console.error('❌ Erreur lors de l\'arrêt:', error);
            this.logError('Erreur arrêt: ' + error.message);
        }
    }

    // Obtenir les informations du client
    async getClientInfo() {
        if (!this.isReady) {
            return null;
        }

        try {
            const info = this.client.info;
            return {
                name: info.pushname,
                phone: info.wid.user,
                platform: info.platform
            };
        } catch (error) {
            this.logError('Erreur récupération info client: ' + error.message);
            return null;
        }
    }
}

// Interface en ligne de commande simple
async function main() {
    const bot = new WhatsAppBot();
    
    // Démarrer le bot
    await bot.start();

    // Gestion de l'arrêt propre
    process.on('SIGINT', async () => {
        console.log('\n🛑 Arrêt du programme...');
        await bot.stop();
        process.exit(0);
    });

    // Interface simple pour envoyer des messages (optionnel)
    if (process.argv.length > 2) {
        const command = process.argv[2];
        
        if (command === 'send' && process.argv.length >= 5) {
            const phoneNumber = process.argv[3];
            const message = process.argv.slice(4).join(' ');
            
            // Attendre que le bot soit prêt
            while (!bot.isReady) {
                await bot.sleep(1000);
            }
            
            await bot.sendMessage(phoneNumber, message);
        }
    }
}

// Exporter la classe pour les tests
module.exports = WhatsAppBot;

// Exécuter si c'est le fichier principal
if (require.main === module) {
    main().catch(console.error);
}