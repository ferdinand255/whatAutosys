const MistralAI = require('./mistral-ai.js');
const fs = require('fs');

async function testStyleAdaptation() {
    console.log('🎭 Test d\'adaptation de style de communication');
    console.log('==============================================\n');
    
    const mistral = new MistralAI('eT89scNzvQqEvvUAyei4OI9ZK6AL9met');
    
    // Scénarios de test avec différents styles
    const testScenarios = [
        {
            name: "Style décontracté avec argot",
            history: `[2025-12-12T10:00:00.000Z] REÇU | User -> Moi: salut mec
[2025-12-12T10:00:30.000Z] ENVOYÉ | Moi -> User: salut ! ça va ?
[2025-12-12T10:01:00.000Z] REÇU | User -> Moi: ouais ça va et toi
[2025-12-12T10:01:30.000Z] ENVOYÉ | Moi -> User: ça va bien merci
[2025-12-12T10:02:00.000Z] REÇU | User -> Moi: cool`,
            newMessage: "tu fais quoi",
            expectedStyle: "décontracté, court, peu de ponctuation"
        },
        {
            name: "Style formel avec ponctuation",
            history: `[2025-12-12T10:00:00.000Z] REÇU | User -> Moi: Bonjour, comment allez-vous ?
[2025-12-12T10:00:30.000Z] ENVOYÉ | Moi -> User: Bonjour ! Je vais bien, merci.
[2025-12-12T10:01:00.000Z] REÇU | User -> Moi: Parfait. Pourriez-vous m'aider avec un projet ?
[2025-12-12T10:01:30.000Z] ENVOYÉ | Moi -> User: Bien sûr, je serais ravi de vous aider.`,
            newMessage: "Merci beaucoup. De quoi avez-vous besoin exactement ?",
            expectedStyle: "formel, ponctuation correcte, vouvoiement"
        },
        {
            name: "Style avec emojis",
            history: `[2025-12-12T10:00:00.000Z] REÇU | User -> Moi: Hey ! 😊 Comment ça va ?
[2025-12-12T10:00:30.000Z] ENVOYÉ | Moi -> User: Salut ! 😄 Ça va super bien !
[2025-12-12T10:01:00.000Z] REÇU | User -> Moi: Cool ! 🎉 Tu fais quoi de beau ?`,
            newMessage: "J'ai une super nouvelle à t'annoncer ! 🎊",
            expectedStyle: "décontracté avec emojis"
        },
        {
            name: "Style messages longs et détaillés",
            history: `[2025-12-12T10:00:00.000Z] REÇU | User -> Moi: Bonjour, j'espère que vous allez bien. Je vous contacte aujourd'hui car j'aurais besoin de votre aide concernant un projet sur lequel je travaille actuellement.
[2025-12-12T10:00:30.000Z] ENVOYÉ | Moi -> User: Bonjour ! Je vais très bien, merci de demander. Je serais ravi de vous aider avec votre projet. Pouvez-vous me donner plus de détails sur ce dont vous avez besoin ?`,
            newMessage: "C'est un projet de développement web assez complexe qui implique plusieurs technologies différentes et je me demandais si vous pourriez me conseiller sur la meilleure approche à adopter.",
            expectedStyle: "messages longs et détaillés"
        }
    ];
    
    for (const scenario of testScenarios) {
        console.log(`📋 Test: ${scenario.name}`);
        console.log(`   Style attendu: ${scenario.expectedStyle}`);
        
        // Sauvegarder l'historique existant
        let originalHistory = '';
        if (fs.existsSync('conversations.log')) {
            originalHistory = fs.readFileSync('conversations.log', 'utf8');
        }
        
        try {
            // Écrire l'historique de test
            fs.writeFileSync('conversations.log', scenario.history);
            
            // Analyser le style
            const history = mistral.readConversationHistory('User@c.us', 10);
            const contextAnalysis = mistral.analyzeConversationContext(history);
            
            console.log(`   Style détecté: ${contextAnalysis.communicationStyle.description}`);
            console.log(`   - Formalité: ${contextAnalysis.communicationStyle.formality}`);
            console.log(`   - Longueur moyenne: ${contextAnalysis.communicationStyle.avgLength} caractères`);
            console.log(`   - Emojis: ${contextAnalysis.communicationStyle.emojis ? 'Oui' : 'Non'}`);
            console.log(`   - Argot: ${contextAnalysis.communicationStyle.slang ? 'Oui' : 'Non'}`);
            console.log(`   - Ponctuation: ${contextAnalysis.communicationStyle.punctuation}`);
            
            // Générer une réponse adaptée
            console.log(`   Message test: "${scenario.newMessage}"`);
            const response = await mistral.generateResponse('User@c.us', 'User', scenario.newMessage);
            console.log(`   Réponse adaptée: "${response}"`);
            
            // Analyser si la réponse s'adapte bien
            const responseAnalysis = this.analyzeResponseAdaptation(response, contextAnalysis.communicationStyle);
            console.log(`   Adaptation: ${responseAnalysis.score}/5 ⭐`);
            console.log(`   Commentaire: ${responseAnalysis.comment}`);
            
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
        
        console.log('');
    }
    
    console.log('🎭 Tests d\'adaptation de style terminés !');
}

// Analyser si la réponse s'adapte bien au style
function analyzeResponseAdaptation(response, expectedStyle) {
    let score = 0;
    let comments = [];
    
    // Vérifier la longueur
    if (expectedStyle.length === 'court' && response.length < 50) {
        score += 1;
        comments.push('Longueur adaptée (court)');
    } else if (expectedStyle.length === 'long' && response.length > 80) {
        score += 1;
        comments.push('Longueur adaptée (long)');
    } else if (expectedStyle.length === 'moyen' && response.length >= 30 && response.length <= 80) {
        score += 1;
        comments.push('Longueur adaptée (moyen)');
    }
    
    // Vérifier les emojis
    const hasEmojis = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/u.test(response);
    if (expectedStyle.emojis === hasEmojis) {
        score += 1;
        comments.push(`Emojis ${hasEmojis ? 'présents' : 'absents'} comme attendu`);
    }
    
    // Vérifier la ponctuation
    const hasPunctuation = /[.!?]/.test(response);
    if ((expectedStyle.punctuation === 'oui' && hasPunctuation) || 
        (expectedStyle.punctuation === 'peu' && !hasPunctuation)) {
        score += 1;
        comments.push('Ponctuation adaptée');
    }
    
    // Vérifier la formalité (approximatif)
    const formalWords = ['vous', 'merci beaucoup', 'parfait', 'certainement'];
    const informalWords = ['tu', 'ouais', 'cool', 'mec', 'salut'];
    
    const isFormal = formalWords.some(word => response.toLowerCase().includes(word));
    const isInformal = informalWords.some(word => response.toLowerCase().includes(word));
    
    if ((expectedStyle.formality === 'formel' && isFormal) ||
        (expectedStyle.formality === 'décontracté' && isInformal) ||
        (expectedStyle.formality === 'neutre' && !isFormal && !isInformal)) {
        score += 1;
        comments.push('Formalité adaptée');
    }
    
    // Vérifier l'absence de salutations robotiques
    const roboticGreetings = ['salut [nom]', 'bonjour [nom]', 'hello [nom]'];
    const hasRoboticGreeting = roboticGreetings.some(greeting => 
        response.toLowerCase().includes(greeting.toLowerCase())
    );
    
    if (!hasRoboticGreeting) {
        score += 1;
        comments.push('Pas de salutation robotique');
    }
    
    return {
        score,
        comment: comments.join(', ') || 'Adaptation à améliorer'
    };
}

if (require.main === module) {
    testStyleAdaptation().catch(console.error);
}

module.exports = testStyleAdaptation;