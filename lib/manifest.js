function buildManifest(config = {}) {
    const baseUrl = config.baseUrl || '';

    return {
        id: 'com.stremio.episode-randomizer',
        version: '1.0.0',
        name: '🎲 Episode Randomizer',
        description: 'Randomly select an episode from any TV series with one click',
        logo: 'https://i.imgur.com/IHtmQk3.jpeg',
        background: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920',

        resources: ['stream'],
        types: ['series'],
        idPrefixes: ['tt'],

        catalogs: [],

        behaviorHints: {
            adult: false,
            configurable: true,
            configurationRequired: true
        },

        config: [
            {
                key: 'tmdbApiKey',
                type: 'text',
                title: 'TMDB API Key',
                required: true
            },
            {
                key: 'excludeSpecials',
                type: 'checkbox',
                title: 'Exclude Specials (Season 0)',
                default: true
            },
            {
                key: 'shuffleMode',
                type: 'select',
                title: 'Shuffle Mode',
                options: ['all', 'exclude-current'],
                optionLabels: {
                    'all': 'All Episodes',
                    'exclude-current': 'Exclude Current Episode'
                },
                default: 'exclude-current'
            }
        ]
    };
}

function parseConfig(configStr) {
    if (!configStr) return {};

    try {
        const decoded = Buffer.from(configStr, 'base64').toString('utf-8');
        return JSON.parse(decoded);
    } catch (e) {
        console.error('[Config] Failed to parse config:', e.message);
        return {};
    }
}

function encodeConfig(config) {
    const json = JSON.stringify(config);
    return Buffer.from(json).toString('base64');
}

module.exports = {
    buildManifest,
    parseConfig,
    encodeConfig
};
