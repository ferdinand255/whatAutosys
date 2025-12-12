// Configuration exemple - Copiez ce fichier vers config.js et modifiez les valeurs

module.exports = {
    // Clé API Mistral (OBLIGATOIRE)
    // Obtenez votre clé sur : https://console.mistral.ai/
    MISTRAL_API_KEY: 'votre_clé_api_mistral_ici',
    
    // Configuration du bot
    BOT_CONFIG: {
        // === RÉPONSES AUTOMATIQUES ===
        autoResponseEnabled: true,
        responseDelay: {
            min: 2000,  // 2 secondes minimum
            max: 5000   // 5 secondes maximum
        },
        
        // === CONTACTS PRIVÉS ===
        allowedContacts: [
            // Exemples (décommentez et modifiez selon vos besoins):
            // '+33123456789',
            // 'nom_contact'
        ],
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
        
        allowedGroups: [
            // Exemples (décommentez et modifiez selon vos besoins):
            // 'Famille',
            // 'Travail',
            // 'Amis'
        ],
        blockedGroups: [
            // Exemples (décommentez et modifiez selon vos besoins):
            // 'Groupe spam',
            // 'Notifications'
        ]
    }
};