const express = require('express');
const router = express.Router();
const { getSummonerByName, getActiveGame } = require('./riotApi');
const { getMatchupAdvice } = require('../services/matchupService');

// Get summoner info by name
router.get('/summoner/:region/:summonerName', async (req, res) => {
  try {
    const { region, summonerName } = req.params;
    console.log(`[Route /summoner/:region/:summonerName] Received request - Region: ${region}, SummonerName: ${summonerName}`);
    
    const summoner = await getSummonerByName(region, summonerName);
    res.json(summoner);
  } catch (error) {
    console.error(`[Route /summoner/:region/:summonerName] Error:`, error.message);
    res.status(error.response?.status || 500).json({
      error: error.message
    });
  }
});

// Get active game for summoner
router.get('/active-game/:region/:puuid', async (req, res) => {
  try {
    const { region, puuid } = req.params;
    console.log(`[Route /active-game/:region/:puuid] Received request - Region: ${region}, PUUID: ${puuid}`);
    
    const game = await getActiveGame(region, puuid);
    res.json(game);
  } catch (error) {
    console.error(`[Route /active-game/:region/:puuid] Error:`, error.message);
    if (error.response?.status === 404) {
      return res.status(404).json({ message: 'No active game found' });
    }
    res.status(error.response?.status || 500).json({
      error: error.message
    });
  }
});

// Get matchup advice
router.post('/matchup-advice', async (req, res) => {
  try {
    const { playerChampion, enemyChampion, role } = req.body;
    console.log(`[Route /matchup-advice] Received request - Player: ${playerChampion}, Enemy: ${enemyChampion}, Role: ${role}`);
    
    const advice = await getMatchupAdvice(playerChampion, enemyChampion, role);
    res.json(advice);
  } catch (error) {
    console.error(`[Route /matchup-advice] Error:`, error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;