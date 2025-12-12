const MistralAI = require('./mistral-ai.js');

async function testMistralSimple() {
    console.log('🧪 Test simple de l\'API Mistral');
    console.log('================================\n');
    
    const mistral = new MistralAI('eT89scNzvQqEvvUAyei4OI9ZK6AL9met');
    
    try {
        // Test 1: shouldRespond
        console.log('📋 Test 1: shouldRespond');
        const testMessages = [
            'Bonjour !',
            'Comment ça va ?',
            'bot stop',
            '',
            'a'
        ];
        
        for (const msg of testMessages) {
            const should = mistral.shouldRespond(msg, 'TestUser');
            console.log(`   "${msg}" -> ${should ? '✅ OUI' : '❌ NON'}`);
        }
        
        // Test 2: analyzeMessageUrgency
        console.log('\n📋 Test 2: analyzeMessageUrgency');
        const urgentMessages = [
            'URGENT: Problème !',
            'Comment ça va ?',
            'Aide-moi s\'il te plaît'
        ];
        
        for (const msg of urgentMessages) {
            const analysis = mistral.analyzeMessageUrgency(msg);
            console.log(`   "${msg}" -> Priorité: ${analysis.priority}, Question: ${analysis.isQuestion}`);
        }
        
        // Test 3: generateResponse
        console.log('\n📋 Test 3: generateResponse');
        const response = await mistral.generateResponse(
            'test_contact',
            'TestUser',
            'Salut ! Comment tu vas ?'
        );
        
        console.log(`   Réponse générée: "${response}"`);
        
        if (response && response.length > 0) {
            console.log('\n✅ Tous les tests Mistral sont passés !');
            return true;
        } else {
            console.log('\n❌ Problème avec la génération de réponse');
            return false;
        }
        
    } catch (error) {
        console.error('\n❌ Erreur lors des tests Mistral:', error);
        return false;
    }
}

if (require.main === module) {
    testMistralSimple().then(success => {
        process.exit(success ? 0 : 1);
    });
}

module.exports = testMistralSimple;