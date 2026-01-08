const axios = require('axios');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: process.env.CACHE_TTL_SECONDS || 300 });

const RIOT_API_KEY = process.env.RIOT_API_KEY;

if (!RIOT_API_KEY) {
  throw new Error('RIOT_API_KEY environment variable is required');
}

const regionMapping = {
  'na1': 'americas',
  'euw1': 'europe',
  'kr': 'asia',
  'br1': 'americas',
  'eun1': 'europe',
  'jp1': 'asia',
  'la1': 'americas',
  'la2': 'americas',
  'oc1': 'sea',
  'tr1': 'europe',
  'ru': 'europe'
};

const createApiClient = (region) => {
  return axios.create({
    baseURL: `https://${region}.api.riotgames.com`,
    headers: {
      'X-Riot-Token': RIOT_API_KEY
    },
    timeout: 10000
  });
};

/**
 * Get summoner information by name
 */
const getSummonerByName = async (region, summonerName) => {
  const cacheKey = `summoner:${region}:${summonerName}`;
  const cached = cache.get(cacheKey);
  
  if (cached) {
    return cached;
  }

  const client = createApiClient(region);
  const response = await client.get(
    `/lol/summoner/v4/summoners/by-name/${encodeURIComponent(summonerName)}`
  );
  
  cache.set(cacheKey, response.data);
  return response.data;
};

/**
 * Get summoner by PUUID
 */
const getSummonerByPuuid = async (region, puuid) => {
  const cacheKey = `summoner:puuid:${region}:${puuid}`;
  const cached = cache.get(cacheKey);
  
  if (cached) {
    return cached;
  }

  const client = createApiClient(region);
  const response = await client.get(`/lol/summoner/v4/summoners/by-puuid/${puuid}`);
  
  cache.set(cacheKey, response.data);
  return response.data;
};

/**
 * Get active game for summoner (Spectator V5 API)
 */
const getActiveGame = async (region, puuid) => {
  const regionalRoute = regionMapping[region] || 'americas';
  const client = createApiClient(regionalRoute);
  
  const response = await client.get(
    `/lol/spectator/v5/active-games/by-summoner/${puuid}`
  );
  
  return response.data;
};

/**
 * Poll for active game with retries
 */
const pollForActiveGame = async (region, puuid, maxAttempts = 10, delayMs = 5000) => {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const game = await getActiveGame(region, puuid);
      return game;
    } catch (error) {
      if (error.response?.status === 404 && attempt < maxAttempts) {
        // Game not started yet, wait and retry
        await new Promise(resolve => setTimeout(resolve, delayMs));
        continue;
      }
      throw error;
    }
  }
  throw new Error('Max polling attempts reached');
};

module.exports = {
  getSummonerByName,
  getSummonerByPuuid,
  getActiveGame,
  pollForActiveGame
};