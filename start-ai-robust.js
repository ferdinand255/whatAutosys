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
    
    // === CONTACTS PRIVÉS ===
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
    ],
    
    // === GROUPES WHATSAPP ===
    groupsEnabled: true,                    // Activer les réponses dans les groupes
    groupResponseRate: 0.2,                 // 20% de chance de répondre dans un groupe
    groupMentionOnly: false,                // true = répondre seulement si mentionné
    groupCooldown: 300000,                  // 5 minutes entre les réponses dans le même groupe
    
    // Liste blanche des groupes autorisés (vide = tous autorisés)
    allowedGroups: [
        // Exemples (décommentez et modifiez selon vos besoins):
        // 'Famille',
        // 'Travail',
        // 'Amis'
    ],
    // Liste noire des groupes bloqués
    blockedGroups: [
        // Exemples (décommentez et modifiez selon vos besoins):
        // 'Groupe spam',
        // 'Notifications'
    ]
};

async function main() {
    console.log('🚀 Démarrage du Bot WhatsApp avec IA Mistral (Version Robuste)');
    console.log('================================================================\n');
    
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

    // Gestion des erreurs non capturées
    process.on('uncaughtException', (error) => {
        console.error('❌ Exception non capturée:', error);
        aiBot.logError('Exception non capturée: ' + error.message);
    });

    try {
        // Démarrer le bot avec les options IA
        await aiBot.startWithAI({
            allowedContacts: botOptions.allowedContacts,
            blockedContacts: botOptions.blockedContacts
        });

        console.log('\n✅ Bot WhatsApp IA démarré avec succès !');
        console.log('📱 Scannez le QR code avec votre téléphone');
        console.log('🤖 Le bot répondra automatiquement aux NOUVEAUX messages avec Mistral AI');
        console.log('⚡ Commandes disponibles: /status, /stats, /help, /stop, /start');
        
        console.log('\n👥 Configuration des groupes:');
        console.log(`   - Groupes activés: ${botOptions.groupsEnabled ? '✅ OUI' : '❌ NON'}`);
        if (botOptions.groupsEnabled) {
            console.log(`   - Taux de réponse: ${Math.round(botOptions.groupResponseRate * 100)}%`);
            console.log(`   - Cooldown: ${Math.round(botOptions.groupCooldown / 60000)} minutes`);
            console.log(`   - Mention obligatoire: ${botOptions.groupMentionOnly ? 'OUI' : 'NON'}`);
            console.log(`   - Groupes autorisés: ${botOptions.allowedGroups.length || 'Tous'}`);
            console.log(`   - Groupes bloqués: ${botOptions.blockedGroups.length || 'Aucun'}`);
        }
        
        console.log('\n💡 Conseils:');
        console.log('   - Les réponses sont générées avec un délai de 2-5 secondes');
        console.log('   - L\'historique des conversations est utilisé pour le contexte');
        console.log('   - Seuls les messages reçus APRÈS le démarrage déclencheront des réponses');
        console.log('   - Dans les groupes, le bot répond de manière plus concise');
        console.log('   - Utilisez Ctrl+C pour arrêter proprement le bot');
        
        console.log('\n🔧 Fonctionnalités:');
        console.log('   - Gestion robuste des erreurs de contact WhatsApp');
        console.log('   - Filtrage efficace des anciens messages');
        console.log('   - Support des conversations privées ET des groupes');
        console.log('   - Adaptation automatique au style de communication');
        console.log('   - Filtrage des stickers et médias');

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