const WhatsAppAIBot = require('./whatsapp-ai-bot.js');
const MistralAI = require('./mistral-ai.js');

class AIBotTester {
    constructor() {
        this.mistralApiKey = 'eT89scNzvQqEvvUAyei4OI9ZK6AL9met';
        this.testResults = [];
    }

    // Test de l'API Mistral
    async testMistralAPI() {
        console.log('🧪 Test 1: API Mistral AI');
        
        try {
            const mistral = new MistralAI(this.mistralApiKey);
            
            const testMessage = 'Bonjour ! Comment ça va ?';
            const response = await mistral.generateResponse(
                'test_contact_123',
                'Test User',
                testMessage
            );

            if (response && response.length > 0) {
                console.log('✅ Test API Mistral: RÉUSSI');
                console.log(`   Question: "${testMessage}"`);
                console.log(`   Réponse: "${response}"`);
                this.testResults.push({ test: 'API Mistral', status: 'RÉUSSI', response });
                return true;
            } else {
                console.log('❌ Test API Mistral: ÉCHEC - Réponse vide');
                this.testResults.push({ test: 'API Mistral', status: 'ÉCHEC', reason: 'Réponse vide' });
                return false;
            }
        } catch (error) {
            console.log('❌ Test API Mistral: ÉCHEC -', error.message);
            this.testResults.push({ test: 'API Mistral', status: 'ÉCHEC', reason: error.message });
            return false;
        }
    }

    // Test de lecture d'historique
    async testHistoryReading() {
        console.log('🧪 Test 2: Lecture d\'historique');
        
        try {
            const mistral = new MistralAI(this.mistralApiKey);
            
            // Créer un faux historique pour le test
            const fs = require('fs');
            const testHistory = `[2025-12-12T10:00:00.000Z] REÇU | Test User -> Moi: Salut !
[2025-12-12T10:00:30.000Z] ENVOYÉ | Moi -> Test User: Bonjour ! Comment ça va ?
[2025-12-12T10:01:00.000Z] REÇU | Test User -> Moi: Ça va bien, merci !
`;
            
            // Sauvegarder l'historique existant s'il y en a un
            let originalHistory = '';
            if (fs.existsSync('conversations.log')) {
                originalHistory = fs.readFileSync('conversations.log', 'utf8');
            }
            
            // Écrire l'historique de test
            fs.writeFileSync('conversations.log', testHistory);
            
            // Tester la lecture
            const history = mistral.readConversationHistory('Test User', 5);
            
            // Restaurer l'historique original
            if (originalHistory) {
                fs.writeFileSync('conversations.log', originalHistory);
            }
            
            if (history.length > 0) {
                console.log('✅ Test lecture historique: RÉUSSI');
                console.log(`   Messages trouvés: ${history.length}`);
                this.testResults.push({ test: 'Lecture historique', status: 'RÉUSSI', messagesCount: history.length });
                return true;
            } else {
                console.log('❌ Test lecture historique: ÉCHEC - Aucun message trouvé');
                this.testResults.push({ test: 'Lecture historique', status: 'ÉCHEC', reason: 'Aucun message trouvé' });
                return false;
            }
        } catch (error) {
            console.log('❌ Test lecture historique: ÉCHEC -', error.message);
            this.testResults.push({ test: 'Lecture historique', status: 'ÉCHEC', reason: error.message });
            return false;
        }
    }

    // Test de contexte de conversation
    async testConversationContext() {
        console.log('🧪 Test 3: Contexte de conversation');
        
        try {
            const mistral = new MistralAI(this.mistralApiKey);
            
            // Simuler une conversation avec contexte
            const context = mistral.buildConversationContext('test_contact', 'Peux-tu me rappeler de quoi on parlait ?');
            
            if (context && context.length >= 2) { // Au moins system message + user message
                console.log('✅ Test contexte conversation: RÉUSSI');
                console.log(`   Messages dans le contexte: ${context.length}`);
                this.testResults.push({ test: 'Contexte conversation', status: 'RÉUSSI', contextLength: context.length });
                return true;
            } else {
                console.log('❌ Test contexte conversation: ÉCHEC - Contexte invalide');
                this.testResults.push({ test: 'Contexte conversation', status: 'ÉCHEC', reason: 'Contexte invalide' });
                return false;
            }
        } catch (error) {
            console.log('❌ Test contexte conversation: ÉCHEC -', error.message);
            this.testResults.push({ test: 'Contexte conversation', status: 'ÉCHEC', reason: error.message });
            return false;
        }
    }

    // Test de filtrage des messages
    async testMessageFiltering() {
        console.log('🧪 Test 4: Filtrage des messages');
        
        try {
            const mistral = new MistralAI(this.mistralApiKey);
            
            const testCases = [
                { message: 'Bonjour !', shouldRespond: true },
                { message: 'Comment ça va ?', shouldRespond: true },
                { message: 'bot stop', shouldRespond: false },
                { message: '', shouldRespond: false },
                { message: 'a', shouldRespond: false },
                { message: 'Peux-tu m\'aider ?', shouldRespond: true }
            ];
            
            let passedTests = 0;
            
            for (const testCase of testCases) {
                const result = mistral.shouldRespond(testCase.message, 'Test User');
                if (result === testCase.shouldRespond) {
                    passedTests++;
                    console.log(`   ✅ "${testCase.message}" -> ${result} (attendu: ${testCase.shouldRespond})`);
                } else {
                    console.log(`   ❌ "${testCase.message}" -> ${result} (attendu: ${testCase.shouldRespond})`);
                }
            }
            
            if (passedTests === testCases.length) {
                console.log('✅ Test filtrage messages: RÉUSSI');
                this.testResults.push({ test: 'Filtrage messages', status: 'RÉUSSI', passedTests, totalTests: testCases.length });
                return true;
            } else {
                console.log(`❌ Test filtrage messages: PARTIEL - ${passedTests}/${testCases.length} réussis`);
                this.testResults.push({ test: 'Filtrage messages', status: 'PARTIEL', passedTests, totalTests: testCases.length });
                return false;
            }
        } catch (error) {
            console.log('❌ Test filtrage messages: ÉCHEC -', error.message);
            this.testResults.push({ test: 'Filtrage messages', status: 'ÉCHEC', reason: error.message });
            return false;
        }
    }

    // Test d'analyse d'urgence
    async testUrgencyAnalysis() {
        console.log('🧪 Test 5: Analyse d\'urgence');
        
        try {
            const mistral = new MistralAI(this.mistralApiKey);
            
            const testCases = [
                { message: 'URGENT: Problème critique !', expectedPriority: 'high' },
                { message: 'Comment faire cela ?', expectedPriority: 'medium' },
                { message: 'Bonjour', expectedPriority: 'low' },
                { message: 'Aide-moi s\'il te plaît !', expectedPriority: 'high' }
            ];
            
            let passedTests = 0;
            
            for (const testCase of testCases) {
                const analysis = mistral.analyzeMessageUrgency(testCase.message);
                if (analysis.priority === testCase.expectedPriority) {
                    passedTests++;
                    console.log(`   ✅ "${testCase.message}" -> ${analysis.priority}`);
                } else {
                    console.log(`   ❌ "${testCase.message}" -> ${analysis.priority} (attendu: ${testCase.expectedPriority})`);
                }
            }
            
            if (passedTests === testCases.length) {
                console.log('✅ Test analyse urgence: RÉUSSI');
                this.testResults.push({ test: 'Analyse urgence', status: 'RÉUSSI', passedTests, totalTests: testCases.length });
                return true;
            } else {
                console.log(`❌ Test analyse urgence: PARTIEL - ${passedTests}/${testCases.length} réussis`);
                this.testResults.push({ test: 'Analyse urgence', status: 'PARTIEL', passedTests, totalTests: testCases.length });
                return false;
            }
        } catch (error) {
            console.log('❌ Test analyse urgence: ÉCHEC -', error.message);
            this.testResults.push({ test: 'Analyse urgence', status: 'ÉCHEC', reason: error.message });
            return false;
        }
    }

    // Test de conversation contextuelle complète
    async testContextualConversation() {
        console.log('🧪 Test 6: Conversation contextuelle complète');
        
        try {
            const mistral = new MistralAI(this.mistralApiKey);
            
            // Simuler une conversation en plusieurs étapes
            console.log('   Étape 1: Premier message');
            const response1 = await mistral.generateResponse(
                'contextual_test',
                'Test User',
                'Bonjour ! Je m\'appelle Alice et je travaille dans l\'informatique.'
            );
            
            console.log(`   Réponse 1: "${response1}"`);
            
            // Simuler l'ajout à l'historique (normalement fait par le bot WhatsApp)
            const fs = require('fs');
            const timestamp = new Date().toISOString();
            const logEntry1 = `[${timestamp}] REÇU | Test User -> Moi: Bonjour ! Je m'appelle Alice et je travaille dans l'informatique.\n`;
            const logEntry2 = `[${timestamp}] ENVOYÉ | Moi -> Test User: ${response1}\n`;
            
            fs.appendFileSync('conversations.log', logEntry1 + logEntry2);
            
            // Attendre un peu
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            console.log('   Étape 2: Message de suivi');
            const response2 = await mistral.generateResponse(
                'contextual_test',
                'Test User',
                'Peux-tu me rappeler mon nom ?'
            );
            
            console.log(`   Réponse 2: "${response2}"`);
            
            // Vérifier si la réponse contient le nom Alice
            const containsName = response2.toLowerCase().includes('alice');
            
            if (containsName) {
                console.log('✅ Test conversation contextuelle: RÉUSSI - Le contexte est maintenu');
                this.testResults.push({ test: 'Conversation contextuelle', status: 'RÉUSSI', contextMaintained: true });
                return true;
            } else {
                console.log('⚠️ Test conversation contextuelle: PARTIEL - Le contexte pourrait être mieux maintenu');
                this.testResults.push({ test: 'Conversation contextuelle', status: 'PARTIEL', contextMaintained: false });
                return false;
            }
        } catch (error) {
            console.log('❌ Test conversation contextuelle: ÉCHEC -', error.message);
            this.testResults.push({ test: 'Conversation contextuelle', status: 'ÉCHEC', reason: error.message });
            return false;
        }
    }

    // Exécuter tous les tests
    async runAllTests() {
        console.log('🚀 Démarrage des tests IA WhatsApp\n');
        
        const startTime = Date.now();
        
        // Exécuter tous les tests
        await this.testMistralAPI();
        await this.testHistoryReading();
        await this.testConversationContext();
        await this.testMessageFiltering();
        await this.testUrgencyAnalysis();
        await this.testContextualConversation();
        
        // Résumé des tests
        const endTime = Date.now();
        const duration = Math.round((endTime - startTime) / 1000);
        
        console.log('\n📊 RÉSUMÉ DES TESTS IA');
        console.log('=====================');
        console.log(`Durée totale: ${duration} secondes\n`);
        
        this.testResults.forEach((result, index) => {
            const status = result.status === 'RÉUSSI' ? '✅' : 
                          result.status === 'ÉCHEC' ? '❌' : '⚠️';
            console.log(`${status} ${result.test}: ${result.status}`);
            if (result.reason) {
                console.log(`   Raison: ${result.reason}`);
            }
            if (result.response) {
                console.log(`   Exemple de réponse: "${result.response.substring(0, 50)}..."`);
            }
        });
        
        const successCount = this.testResults.filter(r => r.status === 'RÉUSSI').length;
        const totalCount = this.testResults.length;
        
        console.log(`\n🎯 Résultat: ${successCount}/${totalCount} tests réussis`);
        
        if (successCount === totalCount) {
            console.log('🎉 Tous les tests sont passés ! Le bot IA est prêt à être utilisé.');
        } else if (successCount > totalCount / 2) {
            console.log('⚠️ La plupart des tests sont passés. Le bot devrait fonctionner correctement.');
        } else {
            console.log('❌ Plusieurs tests ont échoué. Vérifiez la configuration avant utilisation.');
        }
    }
}

// Exécution des tests
async function main() {
    const tester = new AIBotTester();
    await tester.runAllTests();
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = AIBotTester;