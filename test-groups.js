const WhatsAppAIBot = require('./whatsapp-ai-bot.js');
const MistralAI = require('./mistral-ai.js');
const fs = require('fs');

async function testGroupFeatures() {
    console.log('👥 Test des fonctionnalités de groupe');
    console.log('====================================\n');
    
    const mistral = new MistralAI('eT89scNzvQqEvvUAyei4OI9ZK6AL9met');
    
    // Test 1: Analyse du contexte de groupe
    console.log('📋 Test 1: Analyse du contexte de groupe');
    
    const groupHistory = `[2025-12-12T10:00:00.000Z] REÇU | Famille (Alice) -> Moi: Salut tout le monde !
[2025-12-12T10:00:30.000Z] REÇU | Famille (Bob) -> Moi: Hey Alice ! ça va ?
[2025-12-12T10:01:00.000Z] REÇU | Famille (Charlie) -> Moi: Salut les amis 😊
[2025-12-12T10:01:30.000Z] ENVOYÉ | Moi -> Famille: Salut ! ça va bien ici
[2025-12-12T10:02:00.000Z] REÇU | Famille (Alice) -> Moi: Super ! On fait quoi ce weekend ?`;
    
    // Sauvegarder l'historique existant
    let originalHistory = '';
    if (fs.existsSync('conversations.log')) {
        originalHistory = fs.readFileSync('conversations.log', 'utf8');
    }
    
    try {
        // Écrire l'historique de test
        fs.writeFileSync('conversations.log', groupHistory);
        
        // Tester l'analyse du contexte de groupe
        const history = mistral.readConversationHistory('Famille@g.us', 10);
        console.log(`   Messages trouvés: ${history.length}`);
        
        const groupContext = mistral.analyzeGroupContext(history, 'Alice');
        console.log(`   Participants: ${groupContext.participants.join(', ')}`);
        console.log(`   Style du groupe: ${groupContext.groupStyle}`);
        console.log(`   Activité: ${groupContext.activity}`);
        
        // Test 2: Génération de réponse de groupe
        console.log('\n📋 Test 2: Génération de réponse de groupe');
        const groupResponse = await mistral.generateGroupResponse(
            'Famille@g.us',
            'Alice',
            'Quelqu\'un veut venir au cinéma ce soir ?',
            'Famille'
        );
        console.log(`   Réponse générée: "${groupResponse}"`);
        
        // Vérifier que la réponse est appropriée pour un groupe
        const isAppropriate = this.analyzeGroupResponseQuality(groupResponse);
        console.log(`   Qualité: ${isAppropriate.score}/5 ⭐`);
        console.log(`   Commentaire: ${isAppropriate.comment}`);
        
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
    
    // Test 3: Logique de filtrage des groupes
    console.log('\n📋 Test 3: Logique de filtrage des groupes');
    
    const testBot = new WhatsAppAIBot('test_key', {
        groupsEnabled: true,
        groupResponseRate: 1.0, // 100% pour les tests
        groupMentionOnly: false,
        groupCooldown: 0, // Pas de cooldown pour les tests
        allowedGroups: ['Famille', 'Travail'],
        blockedGroups: ['Spam']
    });
    
    const testCases = [
        {
            name: 'Groupe autorisé',
            groupInfo: { id: 'famille@g.us', name: 'Famille', author: 'alice@c.us', authorName: 'Alice' },
            message: 'Salut tout le monde !',
            expected: true
        },
        {
            name: 'Groupe bloqué',
            groupInfo: { id: 'spam@g.us', name: 'Spam', author: 'spammer@c.us', authorName: 'Spammer' },
            message: 'Achetez maintenant !',
            expected: false
        },
        {
            name: 'Message vide',
            groupInfo: { id: 'famille@g.us', name: 'Famille', author: 'alice@c.us', authorName: 'Alice' },
            message: '',
            expected: false
        },
        {
            name: 'Message normal',
            groupInfo: { id: 'amis@g.us', name: 'Amis', author: 'bob@c.us', authorName: 'Bob' },
            message: 'Comment ça va ?',
            expected: false // Pas dans la liste blanche
        }
    ];
    
    testCases.forEach(testCase => {
        const result = testBot.shouldProcessGroupMessage(testCase.groupInfo, testCase.message);
        const status = result === testCase.expected ? '✅' : '❌';
        console.log(`   ${status} ${testCase.name}: ${result ? 'Accepté' : 'Rejeté'} (attendu: ${testCase.expected ? 'Accepté' : 'Rejeté'})`);
    });
    
    // Test 4: Détection de mention
    console.log('\n📋 Test 4: Détection de mention');
    
    const mentionTests = [
        { message: 'Hey bot, tu peux m\'aider ?', expected: true },
        { message: 'Salut tout le monde', expected: false },
        { message: 'L\'assistant peut répondre ?', expected: true },
        { message: '@bot comment ça va ?', expected: true },
        { message: 'J\'ai besoin d\'aide avec l\'IA', expected: true }
    ];
    
    mentionTests.forEach(test => {
        const result = testBot.isBotMentioned(test.message);
        const status = result === test.expected ? '✅' : '❌';
        console.log(`   ${status} "${test.message}" -> ${result ? 'Mentionné' : 'Non mentionné'}`);
    });
    
    console.log('\n👥 Tests de groupe terminés !');
}

// Analyser la qualité d'une réponse de groupe
function analyzeGroupResponseQuality(response) {
    let score = 0;
    let comments = [];
    
    // Vérifier la longueur (doit être concise pour un groupe)
    if (response.length <= 100) {
        score += 2;
        comments.push('Longueur appropriée pour un groupe');
    } else if (response.length <= 150) {
        score += 1;
        comments.push('Longueur acceptable');
    } else {
        comments.push('Trop long pour un groupe');
    }
    
    // Vérifier l'absence de salutations robotiques
    const roboticPhrases = ['salut tout le monde', 'bonjour à tous', 'hello everyone'];
    const hasRoboticPhrase = roboticPhrases.some(phrase => 
        response.toLowerCase().includes(phrase)
    );
    
    if (!hasRoboticPhrase) {
        score += 1;
        comments.push('Pas de salutation robotique');
    }
    
    // Vérifier que c'est une réponse naturelle
    const naturalIndicators = ['!', '?', 'ça', 'oui', 'non', 'peut-être'];
    const isNatural = naturalIndicators.some(indicator => 
        response.toLowerCase().includes(indicator)
    );
    
    if (isNatural) {
        score += 1;
        comments.push('Réponse naturelle');
    }
    
    // Vérifier l'absence de formules trop formelles
    const formalPhrases = ['je vous remercie', 'cordialement', 'veuillez'];
    const isTooFormal = formalPhrases.some(phrase => 
        response.toLowerCase().includes(phrase)
    );
    
    if (!isTooFormal) {
        score += 1;
        comments.push('Ton approprié pour un groupe');
    }
    
    return {
        score,
        comment: comments.join(', ') || 'À améliorer'
    };
}

if (require.main === module) {
    testGroupFeatures().catch(console.error);
}

module.exports = testGroupFeatures;