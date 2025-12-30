const tmdb = require('./tmdb');

async function handleStream(type, id, config, baseUrl = '', req = null) {
    if (type !== 'series') {
        return { streams: [] };
    }

    const [imdbId, seasonStr, episodeStr] = id.split(':');

    if (!imdbId || !imdbId.startsWith('tt')) {
        console.log(`[Stream] Invalid IMDB ID: ${imdbId}`);
        return { streams: [] };
    }

    const currentSeason = parseInt(seasonStr) || 1;
    const currentEpisode = parseInt(episodeStr) || 1;
    const currentVideoId = `${imdbId}:${currentSeason}:${currentEpisode}`;

    console.log(`[Stream] Request for ${imdbId} S${currentSeason}E${currentEpisode}`);

    const tmdbApiKey = config.tmdbApiKey;
    if (!tmdbApiKey) {
        console.log('[Stream] No TMDB API key configured');
        return {
            streams: [{
                name: '🎲 Random Episode',
                title: '⚠️ TMDB API Key Required\nConfigure the addon first',
                externalUrl: 'https://www.themoviedb.org/settings/api'
            }]
        };
    }

    try {
        const options = {
            excludeSpecials: config.excludeSpecials !== false,
            excludeCurrent: config.shuffleMode === 'exclude-current' ? currentVideoId : null
        };

        const randomEpisode = await tmdb.getRandomEpisode(imdbId, tmdbApiKey, options);

        if (!randomEpisode) {
            console.log(`[Stream] No episodes found for ${imdbId}`);
            return {
                streams: [{
                    name: '🎲 Random Episode',
                    title: '❌ No episodes found\nSeries may not be in TMDB',
                    externalUrl: `https://www.themoviedb.org/search?query=${imdbId}`
                }]
            };
        }

        const seriesInfo = await tmdb.getSeriesMetadata(imdbId, tmdbApiKey);
        const seriesName = seriesInfo?.name || 'Series';
        const episodeTitle = `S${randomEpisode.seasonNumber}E${randomEpisode.episodeNumber}: ${randomEpisode.name}`;

        console.log(`[Stream] Random: ${seriesName} ${episodeTitle}`);

        const deepLink = `stremio:///detail/series/${imdbId}/${randomEpisode.videoId}`;

        const redirectParams = new URLSearchParams({
            type: 'series',
            id: imdbId,
            videoId: randomEpisode.videoId,
            title: `${seriesName} - ${episodeTitle}`,
            desc: randomEpisode.overview ? randomEpisode.overview.substring(0, 150) : ''
        });
        const redirectUrl = `${baseUrl}/redirect?${redirectParams.toString()}`;

        return {
            streams: [
                {
                    name: '🎲 TV (Android)',
                    title: `▶️ Play Random Ep\n\n📺 ${episodeTitle}\n\n[DIRECT MODE] Use on Android TV`,
                    externalUrl: deepLink,
                    behaviorHints: {
                        notWebReady: true
                    }
                },
                {
                    name: '🎲 PC (Desktop)',
                    title: `▶️ Play Random Ep\n\n📺 ${episodeTitle}\n\n[REDIRECT MODE] Use on PC/Mac/iOS`,
                    externalUrl: redirectUrl,
                    behaviorHints: {
                        notWebReady: true
                    }
                }
            ]
        };

    } catch (error) {
        console.error('[Stream] Error:', error);
        return {
            streams: [{
                name: '🎲 Random Episode',
                title: `❌ Error: ${error.message}`,
                externalUrl: 'https://www.themoviedb.org/'
            }]
        };
    }
}

module.exports = { handleStream };
