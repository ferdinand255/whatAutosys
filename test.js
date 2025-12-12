const WhatsAppBot = require('./index.js');

class WhatsAppTester {
    constructor() {
        this.bot = new WhatsAppBot();
        this.testResults = [];
    }

    // Fonction utilitaire pour les délais
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Test de connexion
    async testConnection() {
        console.log('🧪 Test 1: Connexion à WhatsApp Web');
        
        try {
            await this.bot.start();
            
            // Attendre la connexion (maximum 60 secondes)
            let attempts = 0;
            const maxAttempts = 60;
            
            while (!this.bot.isReady && attempts < maxAttempts) {
                await this.sleep(1000);
                attempts++;
            }

            if (this.bot.isReady) {
                console.log('✅ Test de connexion: RÉUSSI');
                this.testResults.push({ test: 'Connexion', status: 'RÉUSSI' });
                return true;
            } else {
                console.log('❌ Test de connexion: ÉCHEC (timeout)');
                this.testResults.push({ test: 'Connexion', status: 'ÉCHEC', reason: 'Timeout' });
                return false;
            }
        } catch (error) {
            console.log('❌ Test de connexion: ÉCHEC -', error.message);
            this.testResults.push({ test: 'Connexion', status: 'ÉCHEC', reason: error.message });
            return false;
        }
    }

    // Test d'envoi de message (nécessite un numéro de test)
    async testSendMessage(testPhoneNumber = null) {
        console.log('🧪 Test 2: Envoi de message');
        
        if (!testPhoneNumber) {
            console.log('⚠️  Aucun numéro de test fourni. Test d\'envoi ignoré.');
            this.testResults.push({ test: 'Envoi de message', status: 'IGNORÉ', reason: 'Aucun numéro de test' });
            return false;
        }

        if (!this.bot.isReady) {
            console.log('❌ Test d\'envoi: ÉCHEC - Bot non connecté');
            this.testResults.push({ test: 'Envoi de message', status: 'ÉCHEC', reason: 'Bot non connecté' });
            return false;
        }

        try {
            const testMessage = `Test d'automatisation WhatsApp - ${new Date().toLocaleString()}`;
            const success = await this.bot.sendMessage(testPhoneNumber, testMessage);
            
            if (success) {
                console.log('✅ Test d\'envoi de message: RÉUSSI');
                this.testResults.push({ test: 'Envoi de message', status: 'RÉUSSI' });
                return true;
            } else {
                console.log('❌ Test d\'envoi de message: ÉCHEC');
                this.testResults.push({ test: 'Envoi de message', status: 'ÉCHEC' });
                return false;
            }
        } catch (error) {
            console.log('❌ Test d\'envoi de message: ÉCHEC -', error.message);
            this.testResults.push({ test: 'Envoi de message', status: 'ÉCHEC', reason: error.message });
            return false;
        }
    }

    // Test de réception de message (manuel)
    async testReceiveMessage() {
        console.log('🧪 Test 3: Réception de message');
        console.log('📱 Envoyez un message à ce compte WhatsApp depuis un autre appareil...');
        console.log('⏱️  Attente de 30 secondes pour la réception d\'un message...');
        
        let messageReceived = false;
        const originalHandler = this.bot.handleIncomingMessage.bind(this.bot);
        
        // Intercepter les messages entrants pour le test
        this.bot.handleIncomingMessage = async (message) => {
            messageReceived = true;
            console.log('✅ Message reçu pendant le test !');
            await originalHandler(message);
        };

        // Attendre 30 secondes
        await this.sleep(30000);
        
        // Restaurer le gestionnaire original
        this.bot.handleIncomingMessage = originalHandler;

        if (messageReceived) {
            console.log('✅ Test de réception de message: RÉUSSI');
            this.testResults.push({ test: 'Réception de message', status: 'RÉUSSI' });
            return true;
        } else {
            console.log('⚠️  Test de réception de message: AUCUN MESSAGE REÇU');
            this.testResults.push({ test: 'Réception de message', status: 'AUCUN MESSAGE', reason: 'Aucun message reçu pendant la période de test' });
            return false;
        }
    }

    // Test des fichiers de log
    async testLogFiles() {
        console.log('🧪 Test 4: Vérification des fichiers de log');
        
        const fs = require('fs');
        let success = true;
        const errors = [];

        try {
            // Vérifier conversations.log
            if (fs.existsSync('conversations.log')) {
                const conversationsContent = fs.readFileSync('conversations.log', 'utf8');
                if (conversationsContent.length > 0) {
                    console.log('✅ Fichier conversations.log: OK');
                } else {
                    console.log('⚠️  Fichier conversations.log: VIDE');
                }
            } else {
                errors.push('conversations.log manquant');
                success = false;
            }

            // Vérifier error.log
            if (fs.existsSync('error.log')) {
                console.log('✅ Fichier error.log: OK');
            } else {
                errors.push('error.log manquant');
                success = false;
            }

            if (success) {
                console.log('✅ Test des fichiers de log: RÉUSSI');
                this.testResults.push({ test: 'Fichiers de log', status: 'RÉUSSI' });
            } else {
                console.log('❌ Test des fichiers de log: ÉCHEC -', errors.join(', '));
                this.testResults.push({ test: 'Fichiers de log', status: 'ÉCHEC', reason: errors.join(', ') });
            }

            return success;
        } catch (error) {
            console.log('❌ Test des fichiers de log: ÉCHEC -', error.message);
            this.testResults.push({ test: 'Fichiers de log', status: 'ÉCHEC', reason: error.message });
            return false;
        }
    }

    // Test d'informations client
    async testClientInfo() {
        console.log('🧪 Test 5: Informations du client');
        
        if (!this.bot.isReady) {
            console.log('❌ Test informations client: ÉCHEC - Bot non connecté');
            this.testResults.push({ test: 'Informations client', status: 'ÉCHEC', reason: 'Bot non connecté' });
            return false;
        }

        try {
            const info = await this.bot.getClientInfo();
            
            if (info) {
                console.log('✅ Informations client récupérées:');
                console.log(`   - Nom: ${info.name}`);
                console.log(`   - Téléphone: ${info.phone}`);
                console.log(`   - Plateforme: ${info.platform}`);
                this.testResults.push({ test: 'Informations client', status: 'RÉUSSI' });
                return true;
            } else {
                console.log('❌ Test informations client: ÉCHEC - Aucune information récupérée');
                this.testResults.push({ test: 'Informations client', status: 'ÉCHEC', reason: 'Aucune information' });
                return false;
            }
        } catch (error) {
            console.log('❌ Test informations client: ÉCHEC -', error.message);
            this.testResults.push({ test: 'Informations client', status: 'ÉCHEC', reason: error.message });
            return false;
        }
    }

    // Exécuter tous les tests
    async runAllTests(testPhoneNumber = null) {
        console.log('🚀 Démarrage de la suite de tests WhatsApp\n');
        
        const startTime = Date.now();
        
        // Test 1: Connexion
        const connectionSuccess = await this.testConnection();
        
        if (connectionSuccess) {
            // Test 2: Envoi de message
            await this.testSendMessage(testPhoneNumber);
            
            // Test 3: Réception de message
            await this.testReceiveMessage();
            
            // Test 4: Informations client
            await this.testClientInfo();
        }
        
        // Test 5: Fichiers de log (toujours exécuté)
        await this.testLogFiles();
        
        // Résumé des tests
        const endTime = Date.now();
        const duration = Math.round((endTime - startTime) / 1000);
        
        console.log('\n📊 RÉSUMÉ DES TESTS');
        console.log('==================');
        console.log(`Durée totale: ${duration} secondes\n`);
        
        this.testResults.forEach((result, index) => {
            const status = result.status === 'RÉUSSI' ? '✅' : 
                          result.status === 'ÉCHEC' ? '❌' : '⚠️';
            console.log(`${status} ${result.test}: ${result.status}`);
            if (result.reason) {
                console.log(`   Raison: ${result.reason}`);
            }
        });
        
        const successCount = this.testResults.filter(r => r.status === 'RÉUSSI').length;
        const totalCount = this.testResults.length;
        
        console.log(`\n🎯 Résultat: ${successCount}/${totalCount} tests réussis`);
        
        // Arrêter le bot
        await this.bot.stop();
    }
}

// Exécution des tests
async function main() {
    const tester = new WhatsAppTester();
    
    // Récupérer le numéro de test depuis les arguments de ligne de commande
    const testPhoneNumber = process.argv[2] || null;
    
    if (testPhoneNumber) {
        console.log(`📱 Numéro de test fourni: ${testPhoneNumber}`);
    } else {
        console.log('⚠️  Aucun numéro de test fourni. Le test d\'envoi sera ignoré.');
        console.log('   Usage: node test.js [numéro_de_téléphone]');
        console.log('   Exemple: node test.js +33123456789\n');
    }
    
    await tester.runAllTests(testPhoneNumber);
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = WhatsAppTester;