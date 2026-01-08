import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './src/screens/HomeScreen';
import GameMonitorScreen from './src/screens/GameMonitorScreen';
import MatchupAdviceScreen from './src/screens/MatchupAdviceScreen';

const Stack = createStackNavigator();

const App = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0a0e27',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen 
          name="Home" 
          component={HomeScreen}
          options={{ title: 'League Insight' }}
        />
        <Stack.Screen 
          name="GameMonitor" 
          component={GameMonitorScreen}
          options={{ title: 'Monitoring Game' }}
        />
        <Stack.Screen 
          name="MatchupAdvice" 
          component={MatchupAdviceScreen}
          options={{ title: 'Matchup Advice' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;