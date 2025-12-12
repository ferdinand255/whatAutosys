const MistralAI = require('./mistral-ai.js');
const fs = require('fs');

async function testHistoryFeatures() {
    console.log('🧪 Test des fonctionnalités d\'historique');
    console.log('=========================================\n');
    
    const mistral = new MistralAI('eT89scNzvQqEvvUAyei4OI9ZK6AL9met');
    
    // Créer un historique de test
    const testHistory = `[2025-12-12T10:00:00.000Z] REÇU | Alice -> Moi: Salut ! Je m'appelle Alice
[2025-12-12T10:00:30.000Z] ENVOYÉ | Moi -> Alice: Bonjour Alice ! Ravi de faire ta connaissance
[2025-12-12T10:01:00.000Z] REÇU | Alice -> Moi: Je travaille dans l'informatique
[2025-12-12T10:01:30.000Z] ENVOYÉ | Moi -> Alice: C'est intéressant ! Dans quel domaine exactement ?
[2025-12-12T10:02:00.000Z] REÇU | Alice -> Moi: Je développe des applications web
[2025-12-12T10:02:30.000Z] ENVOYÉ | Moi -> Alice: Super ! Moi aussi je m'intéresse au développement
`;
    
    // Sauvegarder l'historique existant
    let originalHistory = '';
    if (fs.existsSync('conversations.log')) {
        originalHistory = fs.readFileSync('conversations.log', 'utf8');
    }
    
    // Écrire l'historique de test
    fs.writeFileSync('conversations.log', testHistory);
    
    try {
        // Test 1: Lecture de l'historique
        console.log('📋 Test 1: Lecture de l\'historique');
        const history = mistral.readConversationHistory('Alice@c.us', 10);
        console.log(`   Messages trouvés: ${history.length}`);
        history.forEach((msg, i) => {
            console.log(`   ${i+1}. [${msg.type}] ${msg.from}: "${msg.message}"`);
        });
        
        // Test 2: Analyse du contexte
        console.log('\n📋 Test 2: Analyse du contexte');
        const contextAnalysis = mistral.analyzeConversationContext(history);
        console.log(`   Résumé: ${contextAnalysis.summary}`);
        console.log(`   Sujets: ${contextAnalysis.topics.join(', ') || 'Aucun'}`);
        console.log(`   A un nom: ${contextAnalysis.hasName ? 'Oui (' + contextAnalysis.userName + ')' : 'Non'}`);
        
        // Test 3: Construction du contexte complet
        console.log('\n📋 Test 3: Construction du contexte pour Mistral');
        const context = mistral.buildConversationContext('Alice@c.us', 'Peux-tu me rappeler mon nom ?');
        console.log(`   Messages dans le contexte: ${context.length}`);
        console.log(`   Message système inclut le contexte: ${context[0].content.includes('Alice') ? 'Oui' : 'Non'}`);
        
        // Test 4: Génération de réponse avec contexte
        console.log('\n📋 Test 4: Génération de réponse contextuelle');
        const response = await mistral.generateResponse('Alice@c.us', 'Alice', 'Peux-tu me rappeler de quoi on parlait ?');
        console.log(`   Réponse: "${response}"`);
        
        // Vérifier si la réponse utilise le contexte
        const usesContext = response.toLowerCase().includes('alice') || 
                           response.toLowerCase().includes('informatique') || 
                           response.toLowerCase().includes('développement') ||
                           response.toLowerCase().includes('web');
        
        console.log(`   Utilise le contexte: ${usesContext ? '✅ Oui' : '❌ Non'}`);
        
        // Test 5: Filtrage des types de messages
        console.log('\n📋 Test 5: Filtrage des types de messages');
        const testMessages = [
            { type: 'chat', body: 'Bonjour !', expected: true },
            { type: 'sticker', body: '', expected: false },
            { type: 'image', body: 'Photo', expected: false },
            { type: 'audio', body: '', expected: false },
            { type: 'chat', body: '', expected: false }, // Message vide
        ];
        
        // Simuler la classe bot pour tester isSupportedMessageType
        const WhatsAppAIBot = require('./whatsapp-ai-bot.js');
        const testBot = new WhatsAppAIBot('test_key');
        
        testMessages.forEach(testMsg => {
            const result = testBot.isSupportedMessageType(testMsg);
            const status = result === testMsg.expected ? '✅' : '❌';
            console.log(`   ${status} Type: ${testMsg.type}, Body: "${testMsg.body}" -> ${result ? 'Accepté' : 'Rejeté'}`);
        });
        
        console.log('\n🎉 Tests d\'historique terminés !');
        
    } finally {
        // Restaurer l'historique original
        if (originalHistory) {
            fs.writeFileSync('conversations.log', originalHistory);
        } else {
            if (fs.existsSync('conversations.log')) {
                fs.unlinkSync('conversations.log');
            }
        }
    }
}

if (require.main === module) {
    testHistoryFeatures().catch(console.error);
}

module.exports = testHistoryFeatures;