import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator
} from 'react-native';
import ApiService from '../services/ApiService';

const MatchupAdviceScreen = ({ route }) => {
  const { game, summoner } = route.params;
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdvice = async () => {
      try {
        // Find player's champion and lane opponent
        const player = game.participants.find(p => p.puuid === summoner.puuid);
        const playerTeam = player.teamId;
        const enemyTeam = playerTeam === 100 ? 200 : 100;
        
        // Simple lane matching (this would be more sophisticated in production)
        const enemyLaner = game.participants.find(p => p.teamId === enemyTeam);

        if (player && enemyLaner) {
          const matchupAdvice = await ApiService.getMatchupAdvice(
            player.championId,
            enemyLaner.championId,
            'mid' // You would determine actual role from game data
          );
          setAdvice(matchupAdvice);
        }
      } catch (error) {
        console.error('Error fetching advice:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdvice();
  }, [game, summoner]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0bc6e3" />
          <Text style={styles.loadingText}>Loading matchup advice...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.matchup}>
            {advice?.playerChampion} vs {advice?.enemyChampion}
          </Text>
          <View style={[styles.difficultyBadge, 
            { backgroundColor: getDifficultyColor(advice?.difficulty) }]}>
            <Text style={styles.difficultyText}>
              {advice?.difficulty?.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎯 Key Tips</Text>
          {advice?.tips?.map((tip, index) => (
            <View key={index} style={styles.tipItem}>
              <Text style={styles.bulletPoint}>•</Text>
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>

        {advice?.itemBuild && advice.itemBuild.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🛡️ Recommended Items</Text>
            {advice.itemBuild.map((item, index) => (
              <View key={index} style={styles.itemChip}>
                <Text style={styles.itemText}>{item}</Text>
              </View>
            ))}
          </View>
        )}

        {advice?.generalAdvice && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💡 General Advice</Text>
            {advice.generalAdvice.map((tip, index) => (
              <View key={index} style={styles.tipItem}>
                <Text style={styles.bulletPoint}>•</Text>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const getDifficultyColor = (difficulty) => {
  switch(difficulty?.toLowerCase()) {
    case 'easy': return '#4CAF50';
    case 'medium': return '#FF9800';
    case 'hard': return '#F44336';
    case 'extreme': return '#9C27B0';
    default: return '#666';
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 10,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#2a3050',
  },
  matchup: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  difficultyBadge: {
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
  },
  difficultyText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#2a3050',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  tipItem: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  bulletPoint: {
    color: '#0bc6e3',
    marginRight: 10,
    fontSize: 18,
  },
  tipText: {
    flex: 1,
    color: '#ccc',
    fontSize: 16,
    lineHeight: 22,
  },
  itemChip: {
    backgroundColor: '#1a1f3a',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#0bc6e3',
  },
  itemText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default MatchupAdviceScreen;