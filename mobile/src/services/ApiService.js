import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure your backend API URL
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api' 
  : 'https://your-production-api.com/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

class ApiService {
  /**
   * Get summoner information by name
   */
  static async getSummoner(region, summonerName) {
    try {
      const response = await apiClient.get(
        `/summoner/${region}/${encodeURIComponent(summonerName)}`
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching summoner:', error);
      throw error;
    }
  }

  /**
   * Get active game for summoner
   */
  static async getActiveGame(region, puuid) {
    try {
      const response = await apiClient.get(`/active-game/${region}/${puuid}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        // No active game - this is expected
        return null;
      }
      console.error('Error fetching active game:', error);
      throw error;
    }
  }

  /**
   * Get matchup advice
   */
  static async getMatchupAdvice(playerChampion, enemyChampion, role) {
    try {
      const response = await apiClient.post('/matchup-advice', {
        playerChampion,
        enemyChampion,
        role,
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching matchup advice:', error);
      throw error;
    }
  }

  /**
   * Save user preferences
   */
  static async savePreferences(preferences) {
    try {
      await AsyncStorage.setItem('userPreferences', JSON.stringify(preferences));
    } catch (error) {
      console.error('Error saving preferences:', error);
    }
  }

  /**
   * Load user preferences
   */
  static async loadPreferences() {
    try {
      const data = await AsyncStorage.getItem('userPreferences');
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error loading preferences:', error);
      return null;
    }
  }
}

export default ApiService;