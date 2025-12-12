const WhatsAppAIBot = require('./whatsapp-ai-bot.js');
const fs = require('fs');
const path = require('path');

// Fonction pour charger la configuration
function loadConfig() {
    const configPath = path.join(__dirname, 'config.js');
    const exampleConfigPath = path.join(__dirname, 'config.example.js');
    
    // Vérifier si config.js existe
    if (!fs.existsSync(configPath)) {
        console.error('❌ Fichier config.js non trouvé !');
        console.log('📋 Veuillez suivre ces étapes :');
        console.log('1. Copiez config.example.js vers config.js');
        console.log('2. Modifiez config.js avec votre clé API Mistral');
        console.log('3. Relancez le bot');
        console.log('\nCommandes :');
        console.log('cp config.example.js config.js');
        console.log('# Puis éditez config.js avec votre clé API');
        process.exit(1);
    }
    
    try {
        const config = require('./config.js');
        
        // Vérifier que la clé API est définie
        if (!config.MISTRAL_API_KEY || config.MISTRAL_API_KEY === 'votre_clé_api_mistral_ici') {
            console.error('❌ Clé API Mistral non configurée !');
            console.log('📋 Veuillez :');
            console.log('1. Obtenir une clé API sur https://console.mistral.ai/');
            console.log('2. Modifier MISTRAL_API_KEY dans config.js');
            console.log('3. Relancer le bot');
            process.exit(1);
        }
        
        return config;
    } catch (error) {
        console.error('❌ Erreur lors du chargement de config.js :', error.message);
        console.log('📋 Vérifiez la syntaxe de votre fichier config.js');
        process.exit(1);
    }
}

async function main() {
    console.log('🚀 Démarrage du Bot WhatsApp avec IA Mistral (Version Sécurisée)');
    console.log('================================================================\n');
    
    // Charger la configuration
    const config = loadConfig();
    console.log('✅ Configuration chargée avec succès');
    
    // Créer le bot avec la configuration
    const aiBot = new WhatsAppAIBot(config.MISTRAL_API_KEY, config.BOT_CONFIG);
    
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

    process.on('uncaughtException', (error) => {
        console.error('❌ Exception non capturée:', error);
        aiBot.logError('Exception non capturée: ' + error.message);
    });

    try {
        // Démarrer le bot avec les options IA
        await aiBot.startWithAI({
            allowedContacts: config.BOT_CONFIG.allowedContacts,
            blockedContacts: config.BOT_CONFIG.blockedContacts,
            allowedGroups: config.BOT_CONFIG.allowedGroups,
            blockedGroups: config.BOT_CONFIG.blockedGroups
        });

        console.log('\n✅ Bot WhatsApp IA démarré avec succès !');
        console.log('📱 Scannez le QR code avec votre téléphone');
        console.log('🤖 Le bot répondra automatiquement aux NOUVEAUX messages avec Mistral AI');
        console.log('⚡ Commandes disponibles: /status, /stats, /help, /stop, /start');
        
        console.log('\n👥 Configuration des groupes:');
        console.log(`   - Groupes activés: ${config.BOT_CONFIG.groupsEnabled ? '✅ OUI' : '❌ NON'}`);
        if (config.BOT_CONFIG.groupsEnabled) {
            console.log(`   - Taux de réponse: ${Math.round(config.BOT_CONFIG.groupResponseRate * 100)}%`);
            console.log(`   - Cooldown: ${Math.round(config.BOT_CONFIG.groupCooldown / 60000)} minutes`);
            console.log(`   - Mention obligatoire: ${config.BOT_CONFIG.groupMentionOnly ? 'OUI' : 'NON'}`);
            console.log(`   - Groupes autorisés: ${config.BOT_CONFIG.allowedGroups.length || 'Tous'}`);
            console.log(`   - Groupes bloqués: ${config.BOT_CONFIG.blockedGroups.length || 'Aucun'}`);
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
    
    const config = loadConfig();
    const MistralAI = require('./mistral-ai.js');
    const mistral = new MistralAI(config.MISTRAL_API_KEY);
    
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