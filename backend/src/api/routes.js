const express = require('express');
const router = express.Router();
const { getSummonerByName, getActiveGame } = require('./riotApi');
const { getMatchupAdvice } = require('../services/matchupService');

// Get summoner info by name
router.get('/summoner/:region/:summonerName', async (req, res) => {
  try {
    const { region, summonerName } = req.params;
    const summoner = await getSummonerByName(region, summonerName);
    res.json(summoner);
  } catch (error) {
    res.status(error.response?.status || 500).json({
      error: error.message
    });
  }
});

// Get active game for summoner
router.get('/active-game/:region/:puuid', async (req, res) => {
  try {
    const { region, puuid } = req.params;
    const game = await getActiveGame(region, puuid);
    res.json(game);
  } catch (error) {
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
    const advice = await getMatchupAdvice(playerChampion, enemyChampion, role);
    res.json(advice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;