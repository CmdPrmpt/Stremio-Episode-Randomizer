const fetch = require('node-fetch');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 3600 });

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

async function findSeriesByImdbId(imdbId, apiKey) {
    const cacheKey = `find_${imdbId}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    const url = `${TMDB_BASE_URL}/find/${imdbId}?api_key=${apiKey}&external_source=imdb_id`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.tv_results && data.tv_results.length > 0) {
        cache.set(cacheKey, data.tv_results[0]);
        return data.tv_results[0];
    }

    return null;
}

async function getSeriesDetails(tmdbId, apiKey) {
    const cacheKey = `series_${tmdbId}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    const url = `${TMDB_BASE_URL}/tv/${tmdbId}?api_key=${apiKey}`;
    const response = await fetch(url);
    const data = await response.json();

    cache.set(cacheKey, data);
    return data;
}

async function getSeasonDetails(tmdbId, seasonNumber, apiKey) {
    const cacheKey = `season_${tmdbId}_${seasonNumber}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    const url = `${TMDB_BASE_URL}/tv/${tmdbId}/season/${seasonNumber}?api_key=${apiKey}`;
    const response = await fetch(url);
    const data = await response.json();

    cache.set(cacheKey, data);
    return data;
}

async function getAllEpisodes(imdbId, apiKey, options = {}) {
    const { excludeSpecials = true, seasons = null } = options;

    const series = await findSeriesByImdbId(imdbId, apiKey);
    if (!series) {
        console.log(`[TMDB] Series not found for IMDB ID: ${imdbId}`);
        return [];
    }

    const details = await getSeriesDetails(series.id, apiKey);
    if (!details || !details.seasons) {
        console.log(`[TMDB] No seasons found for series: ${series.name}`);
        return [];
    }

    const allEpisodes = [];

    for (const season of details.seasons) {
        if (excludeSpecials && season.season_number === 0) {
            continue;
        }

        if (seasons && !seasons.includes(season.season_number)) {
            continue;
        }

        try {
            const seasonData = await getSeasonDetails(series.id, season.season_number, apiKey);
            if (seasonData && seasonData.episodes) {
                for (const episode of seasonData.episodes) {
                    allEpisodes.push({
                        imdbId: imdbId,
                        tmdbId: series.id,
                        seasonNumber: season.season_number,
                        episodeNumber: episode.episode_number,
                        name: episode.name,
                        overview: episode.overview,
                        stillPath: episode.still_path,
                        airDate: episode.air_date,
                        videoId: `${imdbId}:${season.season_number}:${episode.episode_number}`
                    });
                }
            }
        } catch (err) {
            console.error(`[TMDB] Error fetching season ${season.season_number}:`, err.message);
        }
    }

    console.log(`[TMDB] Found ${allEpisodes.length} episodes for ${details.name}`);
    return allEpisodes;
}

async function getRandomEpisode(imdbId, apiKey, options = {}) {
    const { excludeCurrent = null } = options;

    const episodes = await getAllEpisodes(imdbId, apiKey, options);
    if (episodes.length === 0) return null;

    let availableEpisodes = episodes;
    if (excludeCurrent) {
        availableEpisodes = episodes.filter(ep => ep.videoId !== excludeCurrent);
    }

    if (availableEpisodes.length === 0) return null;

    const randomIndex = Math.floor(Math.random() * availableEpisodes.length);
    return availableEpisodes[randomIndex];
}

async function getSeriesMetadata(imdbId, apiKey) {
    const series = await findSeriesByImdbId(imdbId, apiKey);
    if (!series) return null;

    const details = await getSeriesDetails(series.id, apiKey);
    return {
        name: details.name,
        poster: details.poster_path ? `https://image.tmdb.org/t/p/w500${details.poster_path}` : null,
        backdrop: details.backdrop_path ? `https://image.tmdb.org/t/p/original${details.backdrop_path}` : null,
        totalSeasons: details.number_of_seasons,
        totalEpisodes: details.number_of_episodes
    };
}

module.exports = {
    findSeriesByImdbId,
    getSeriesDetails,
    getSeasonDetails,
    getAllEpisodes,
    getRandomEpisode,
    getSeriesMetadata
};
