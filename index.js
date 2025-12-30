require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const { buildManifest, parseConfig, encodeConfig } = require('./lib/manifest');
const { handleStream } = require('./lib/streamHandler');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 7000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

app.use('/static', express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.redirect('/configure');
});

app.get('/configure', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'configure.html'));
});

app.get('/:config/configure', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'configure.html'));
});

app.post('/api/validate-tmdb', async (req, res) => {
    const { apiKey } = req.body;

    if (!apiKey) {
        return res.json({ valid: false, error: 'No API key provided' });
    }

    try {
        const fetch = require('node-fetch');
        const response = await fetch(`https://api.themoviedb.org/3/configuration?api_key=${apiKey}`);
        if (response.ok) {
            res.json({ valid: true });
        } else {
            res.json({ valid: false, error: 'Invalid API key' });
        }
    } catch (error) {
        res.json({ valid: false, error: error.message });
    }
});

app.post('/api/generate', (req, res) => {
    const config = req.body;
    const encodedConfig = encodeConfig(config);
    const manifestUrl = `${BASE_URL}/${encodedConfig}/manifest.json`;
    res.json({ manifestUrl });
});

app.get('/manifest.json', (req, res) => {
    const manifest = buildManifest();
    res.json(manifest);
});

app.get('/:config/manifest.json', (req, res) => {
    const config = parseConfig(req.params.config);
    const manifest = buildManifest({ baseUrl: BASE_URL, ...config });

    if (config.tmdbApiKey) {
        manifest.behaviorHints.configurationRequired = false;
    }

    res.json(manifest);
});

app.get('/stream/:type/:id.json', async (req, res) => {
    const result = await handleStream(req.params.type, req.params.id, {}, BASE_URL, req);
    res.json(result);
});

app.get('/:config/stream/:type/:id.json', async (req, res) => {
    const config = parseConfig(req.params.config);
    const result = await handleStream(req.params.type, req.params.id, config, BASE_URL, req);
    res.json(result);
});

app.get('/redirect', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'redirect.html'));
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok', version: '1.0.0' });
});

app.listen(PORT, () => {
    console.log('');
    console.log('╔═══════════════════════════════════════════════════════╗');
    console.log('║       🎲 Episode Randomizer Addon Started! 🎲          ║');
    console.log('╠═══════════════════════════════════════════════════════╣');
    console.log(`║  Configure:  ${BASE_URL}/configure`.padEnd(56) + '║');
    console.log(`║  Manifest:   ${BASE_URL}/manifest.json`.padEnd(56) + '║');
    console.log('╚═══════════════════════════════════════════════════════╝');
    console.log('');
});
