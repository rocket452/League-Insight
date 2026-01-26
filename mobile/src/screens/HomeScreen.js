import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import ApiService from '../services/ApiService';

const HomeScreen = ({ navigation }) => {
  const [summonerName, setSummonerName] = useState('');
  const [region, setRegion] = useState('na1');
  const [loading, setLoading] = useState(false);

  const regions = [
    { label: 'North America', value: 'na1' },
    { label: 'Europe West', value: 'euw1' },
    { label: 'Europe Nordic & East', value: 'eun1' },
    { label: 'Korea', value: 'kr' },
    { label: 'Brazil', value: 'br1' },
    { label: 'Japan', value: 'jp1' },
    { label: 'LAN', value: 'la1' },
    { label: 'LAS', value: 'la2' },
    { label: 'Oceania', value: 'oc1' },
    { label: 'Turkey', value: 'tr1' },
  ];

  const handleStartMonitoring = async () => {
    if (!summonerName.trim()) {
      Alert.alert('Error', 'Please enter a summoner name');
      return;
    }

    setLoading(true);
    try {
      const summoner = await ApiService.getSummoner(region, summonerName);
      navigation.navigate('GameMonitor', { 
        summoner, 
        region 
      });
    } catch (error) {
      Alert.alert(
        'Error',
        error.response?.status === 404 
          ? 'Summoner not found. Please check the name and region.'
          : 'Failed to fetch summoner data. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.title}>League Insight</Text>
          <Text style={styles.subtitle}>Loading Screen Companion</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Summoner Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your summoner name"
            placeholderTextColor="#666"
            value={summonerName}
            onChangeText={setSummonerName}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Region</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={region}
              onValueChange={setRegion}
              style={styles.picker}
            >
              {regions.map(r => (
                <Picker.Item 
                  key={r.value} 
                  label={r.label} 
                  value={r.value} 
                />
              ))}
            </Picker>
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleStartMonitoring}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Loading...' : 'Start Monitoring'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Enter champion select and we'll notify you when the game starts!
          </Text>
        </View>
      </KeyboardAvoidingView>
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
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
  },
  form: {
    flex: 1,
  },
  label: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#1a1f3a',
    borderRadius: 8,
    padding: 15,
    color: '#fff',
    fontSize: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#2a3050',
  },
  pickerContainer: {
    backgroundColor: '#1a1f3a',
    borderRadius: 8,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#2a3050',
  },
  picker: {
    color: '#fff',
  },
  button: {
    backgroundColor: '#0bc6e3',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#666',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    color: '#888',
    textAlign: 'center',
    fontSize: 14,
  },
});

export default HomeScreen;