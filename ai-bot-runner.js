const WhatsAppAIBot = require('./whatsapp-ai-bot.js');

// Configuration
const MISTRAL_API_KEY = 'eT89scNzvQqEvvUAyei4OI9ZK6AL9met';

// Options du bot (personnalisables)
const botOptions = {
    autoResponseEnabled: true,
    responseDelay: {
        min: 2000,  // 2 secondes minimum
        max: 5000   // 5 secondes maximum
    },
    // Liste blanche des contacts autorisés (vide = tous autorisés)
    allowedContacts: [
        // Exemples (décommentez et modifiez selon vos besoins):
        // '+33123456789',
        // 'nom_contact'
    ],
    // Liste noire des contacts bloqués
    blockedContacts: [
        // Exemples (décommentez et modifiez selon vos besoins):
        // '+33987654321',
        // 'spam_contact'
    ]
};

async function main() {
    console.log('🚀 Démarrage du Bot WhatsApp avec IA Mistral');
    console.log('==========================================\n');
    
    // Créer le bot avec l'API Mistral
    const aiBot = new WhatsAppAIBot(MISTRAL_API_KEY, botOptions);
    
    // Gestion de l'arrêt propre
    process.on('SIGINT', async () => {
        console.log('\n🛑 Arrêt du bot en cours...');
        await aiBot.stopWithStats();
        process.exit(0);
    });

    // Gestion des erreurs non capturées
    process.on('unhandledRejection', (reason, promise) => {
        console.error('❌ Erreur non gérée:', reason);
        aiBot.logError('Erreur non gérée: ' + reason);
    });

    try {
        // Démarrer le bot avec les options IA
        await aiBot.startWithAI({
            allowedContacts: botOptions.allowedContacts,
            blockedContacts: botOptions.blockedContacts
        });

        console.log('\n✅ Bot WhatsApp IA démarré avec succès !');
        console.log('📱 Scannez le QR code avec votre téléphone');
        console.log('🤖 Le bot répondra automatiquement aux messages avec Mistral AI');
        console.log('⚡ Commandes disponibles: /status, /stats, /help, /stop, /start');
        console.log('\n💡 Conseils:');
        console.log('   - Les réponses sont générées avec un délai de 2-5 secondes');
        console.log('   - L\'historique des conversations est utilisé pour le contexte');
        console.log('   - Utilisez Ctrl+C pour arrêter proprement le bot');

    } catch (error) {
        console.error('❌ Erreur lors du démarrage:', error);
        process.exit(1);
    }
}

// Fonction utilitaire pour tester l'API Mistral
async function testMistralAPI() {
    console.log('🧪 Test de l\'API Mistral...');
    
    const MistralAI = require('./mistral-ai.js');
    const mistral = new MistralAI(MISTRAL_API_KEY);
    
    try {
        const testResponse = await mistral.generateResponse(
            'test_contact',
            'Test User',
            'Bonjour, peux-tu me dire comment tu fonctionnes ?'
        );
        
        console.log('✅ Test API Mistral réussi !');
        console.log('🤖 Réponse test:', testResponse);
        return true;
    } catch (error) {
        console.error('❌ Test API Mistral échoué:', error.message);
        return false;
    }
}

// Vérifier les arguments de ligne de commande
if (process.argv.includes('--test-api')) {
    testMistralAPI().then(success => {
        process.exit(success ? 0 : 1);
    });
} else {
    main().catch(error => {
        console.error('❌ Erreur fatale:', error);
        process.exit(1);
    });
}