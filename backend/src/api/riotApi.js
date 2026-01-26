const axios = require('axios');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: process.env.CACHE_TTL_SECONDS || 300 });

const RIOT_API_KEY = process.env.RIOT_API_KEY;

if (!RIOT_API_KEY) {
  throw new Error('RIOT_API_KEY environment variable is required');
}

// Debug: Show first 10 characters of API key to verify it's loaded
console.log('🔑 API Key loaded:', RIOT_API_KEY?.substring(0, 10) + '...');
console.log('🔑 Key format valid:', RIOT_API_KEY?.startsWith('RGAPI-') ? '✅ YES' : '❌ NO - Should start with RGAPI-');
console.log('🔑 Key length:', RIOT_API_KEY?.length, 'characters');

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
  
  console.log(`[getSummonerByName] Region: ${region}, Name: ${summonerName}`);
  
  if (cached) {
    console.log(`[getSummonerByName] Cache hit for ${cacheKey}`);
    return cached;
  }

  console.log(`[getSummonerByName] Cache miss, fetching from Riot API...`);
  const client = createApiClient(region);
  const url = `/lol/summoner/v4/summoners/by-name/${encodeURIComponent(summonerName)}`;
  console.log(`[getSummonerByName] Request URL: https://${region}.api.riotgames.com${url}`);
  
  try {
    const response = await client.get(url);
    console.log(`[getSummonerByName] Success - Status: ${response.status}`);
    cache.set(cacheKey, response.data);
    return response.data;
  } catch (error) {
    console.error(`[getSummonerByName] Error:`, {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      code: error.code
    });
    throw error;
  }
};

/**
 * Get summoner by PUUID
 */
const getSummonerByPuuid = async (region, puuid) => {
  const cacheKey = `summoner:puuid:${region}:${puuid}`;
  const cached = cache.get(cacheKey);
  
  console.log(`[getSummonerByPuuid] Region: ${region}, PUUID: ${puuid}`);
  
  if (cached) {
    console.log(`[getSummonerByPuuid] Cache hit for ${cacheKey}`);
    return cached;
  }

  console.log(`[getSummonerByPuuid] Cache miss, fetching from Riot API...`);
  const client = createApiClient(region);
  const url = `/lol/summoner/v4/summoners/by-puuid/${puuid}`;
  console.log(`[getSummonerByPuuid] Request URL: https://${region}.api.riotgames.com${url}`);
  
  try {
    const response = await client.get(url);
    console.log(`[getSummonerByPuuid] Success - Status: ${response.status}`);
    cache.set(cacheKey, response.data);
    return response.data;
  } catch (error) {
    console.error(`[getSummonerByPuuid] Error:`, {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      code: error.code
    });
    throw error;
  }
};

/**
 * Get active game for summoner (Spectator V5 API)
 */
const getActiveGame = async (region, puuid) => {
  const regionalRoute = regionMapping[region] || 'americas';
  console.log(`[getActiveGame] Region: ${region} -> Regional Route: ${regionalRoute}, PUUID: ${puuid}`);
  
  const client = createApiClient(regionalRoute);
  const url = `/lol/spectator/v5/active-games/by-summoner/${puuid}`;
  console.log(`[getActiveGame] Request URL: https://${regionalRoute}.api.riotgames.com${url}`);
  
  try {
    const response = await client.get(url);
    console.log(`[getActiveGame] Success - Status: ${response.status}`);
    return response.data;
  } catch (error) {
    console.error(`[getActiveGame] Error:`, {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      code: error.code
    });
    throw error;
  }
};

/**
 * Poll for active game with retries
 */
const pollForActiveGame = async (region, puuid, maxAttempts = 10, delayMs = 5000) => {
  console.log(`[pollForActiveGame] Starting poll for region: ${region}, PUUID: ${puuid}, maxAttempts: ${maxAttempts}`);
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    console.log(`[pollForActiveGame] Attempt ${attempt}/${maxAttempts}`);
    try {
      const game = await getActiveGame(region, puuid);
      console.log(`[pollForActiveGame] Game found on attempt ${attempt}`);
      return game;
    } catch (error) {
      if (error.response?.status === 404 && attempt < maxAttempts) {
        console.log(`[pollForActiveGame] No active game found (404), waiting ${delayMs}ms before retry...`);
        await new Promise(resolve => setTimeout(resolve, delayMs));
        continue;
      }
      console.error(`[pollForActiveGame] Failed after ${attempt} attempts`);
      throw error;
    }
  }
  console.error(`[pollForActiveGame] Max polling attempts (${maxAttempts}) reached`);
  throw new Error('Max polling attempts reached');
};

module.exports = {
  getSummonerByName,
  getSummonerByPuuid,
  getActiveGame,
  pollForActiveGame
};