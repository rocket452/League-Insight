import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Alert
} from 'react-native';
import ApiService from '../services/ApiService';
import PushNotification from 'react-native-push-notification';

const GameMonitorScreen = ({ route, navigation }) => {
  const { summoner, region } = route.params;
  const [status, setStatus] = useState('Waiting for game to start...');
  const [polling, setPolling] = useState(true);

  useEffect(() => {
    let pollInterval;

    const startPolling = async () => {
      pollInterval = setInterval(async () => {
        try {
          const game = await ApiService.getActiveGame(region, summoner.puuid);
          
          if (game) {
            setPolling(false);
            setStatus('Game found! Loading matchup advice...');
            
            // Send push notification
            PushNotification.localNotification({
              title: 'Game Started!',
              message: 'Your League of Legends game has begun',
            });

            // Navigate to matchup advice
            setTimeout(() => {
              navigation.replace('MatchupAdvice', { 
                game, 
                summoner,
                region 
              });
            }, 1000);
          }
        } catch (error) {
          if (error.response?.status !== 404) {
            console.error('Polling error:', error);
            setStatus('Error checking for game. Retrying...');
          }
        }
      }, 5000); // Poll every 5 seconds
    };

    startPolling();

    return () => {
      if (pollInterval) {
        clearInterval(pollInterval);
      }
    };
  }, [summoner, region, navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <ActivityIndicator size="large" color="#0bc6e3" />
        <Text style={styles.summonerName}>{summoner.name}</Text>
        <Text style={styles.status}>{status}</Text>
        <View style={styles.instructions}>
          <Text style={styles.instructionText}>
            • Enter champion select on your PC
          </Text>
          <Text style={styles.instructionText}>
            • Pick your champion
          </Text>
          <Text style={styles.instructionText}>
            • We'll notify you when loading screen appears
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  summonerName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
    marginBottom: 10,
  },
  status: {
    fontSize: 16,
    color: '#0bc6e3',
    marginBottom: 40,
  },
  instructions: {
    marginTop: 40,
  },
  instructionText: {
    fontSize: 16,
    color: '#888',
    marginBottom: 10,
  },
});

export default GameMonitorScreen;