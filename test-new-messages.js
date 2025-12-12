const WhatsAppAIBot = require('./whatsapp-ai-bot.js');

// Test du filtrage des nouveaux messages
async function testNewMessageFiltering() {
    console.log('🧪 Test du filtrage des nouveaux messages\n');
    
    const MISTRAL_API_KEY = 'eT89scNzvQqEvvUAyei4OI9ZK6AL9met';
    
    // Créer une instance du bot
    const bot = new WhatsAppAIBot(MISTRAL_API_KEY);
    
    // Simuler différents scénarios de messages
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const oneMinuteAgo = new Date(now.getTime() - 60 * 1000);
    const futureTime = new Date(now.getTime() + 60 * 1000);
    
    // Simuler le démarrage du bot
    bot.startTime = now;
    bot.botReady = true;
    
    console.log(`🕐 Heure de démarrage simulée: ${now.toLocaleString()}\n`);
    
    // Test des messages avec différents timestamps
    const testMessages = [
        {
            description: 'Message d\'il y a 1 heure (ANCIEN)',
            timestamp: Math.floor(oneHourAgo.getTime() / 1000),
            expectedResult: false
        },
        {
            description: 'Message d\'il y a 1 minute (ANCIEN)',
            timestamp: Math.floor(oneMinuteAgo.getTime() / 1000),
            expectedResult: false
        },
        {
            description: 'Message reçu maintenant (NOUVEAU)',
            timestamp: Math.floor(now.getTime() / 1000),
            expectedResult: true
        },
        {
            description: 'Message futur (NOUVEAU)',
            timestamp: Math.floor(futureTime.getTime() / 1000),
            expectedResult: true
        }
    ];
    
    let passedTests = 0;
    
    for (const testMessage of testMessages) {
        // Simuler un objet message WhatsApp
        const mockMessage = {
            timestamp: testMessage.timestamp,
            from: 'test_contact',
            _data: {
                notifyName: 'Test Contact'
            }
        };
        
        const result = bot.isNewMessage(mockMessage);
        const messageTime = new Date(testMessage.timestamp * 1000);
        
        console.log(`📝 Test: ${testMessage.description}`);
        console.log(`   Heure du message: ${messageTime.toLocaleString()}`);
        console.log(`   Résultat: ${result ? '✅ NOUVEAU' : '⏭️ ANCIEN'}`);
        console.log(`   Attendu: ${testMessage.expectedResult ? '✅ NOUVEAU' : '⏭️ ANCIEN'}`);
        
        if (result === testMessage.expectedResult) {
            console.log(`   ✅ Test réussi\n`);
            passedTests++;
        } else {
            console.log(`   ❌ Test échoué\n`);
        }
    }
    
    console.log(`🎯 Résultat: ${passedTests}/${testMessages.length} tests réussis`);
    
    if (passedTests === testMessages.length) {
        console.log('🎉 Tous les tests de filtrage sont passés !');
        console.log('✅ Le bot ignorera correctement les anciens messages');
    } else {
        console.log('❌ Certains tests ont échoué, vérifiez la logique de filtrage');
    }
    
    return passedTests === testMessages.length;
}

// Test du comportement en conditions réelles
async function demonstrateFiltering() {
    console.log('\n' + '='.repeat(50));
    console.log('📋 DÉMONSTRATION DU COMPORTEMENT EN CONDITIONS RÉELLES');
    console.log('='.repeat(50) + '\n');
    
    console.log('🚀 Quand vous démarrez le bot avec npm run start-ai :');
    console.log('');
    console.log('1. 🕐 Le bot enregistre l\'heure de démarrage');
    console.log('2. 📱 Vous scannez le QR code');
    console.log('3. ✅ WhatsApp se connecte');
    console.log('4. 📨 WhatsApp peut envoyer TOUS les messages récents (anciens + nouveaux)');
    console.log('5. 🎯 Le bot IGNORE automatiquement les messages antérieurs au démarrage');
    console.log('6. 🤖 Le bot répond UNIQUEMENT aux nouveaux messages reçus après connexion');
    console.log('');
    console.log('📊 Exemple de logs que vous verrez :');
    console.log('');
    console.log('⏭️ Message ancien ignoré de Alice (12/12/2025 09:30:00) - Antérieur au démarrage');
    console.log('⏭️ Message ancien ignoré de Bob (12/12/2025 09:45:00) - Antérieur au démarrage');
    console.log('🆕 Nouveau message détecté de Charlie (12/12/2025 10:15:00)');
    console.log('🤖 Génération de réponse automatique pour Charlie...');
    console.log('✅ Réponse automatique envoyée à Charlie');
    console.log('');
    console.log('🎯 RÉSULTAT : Seul Charlie recevra une réponse automatique !');
}

// Exécution
async function main() {
    await testNewMessageFiltering();
    await demonstrateFiltering();
}

if (require.main === module) {
    main().catch(console.error);
}

module.exports = { testNewMessageFiltering };