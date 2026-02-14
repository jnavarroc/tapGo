/**
 * TapGo — Navigation stack
 *
 * Stack principal: Login → Menu → Game → Leaderboard / Profile
 */
import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {COLORS} from '../utils/constants';

import LoginScreen from './screens/LoginScreen';
import MenuScreen from './screens/MenuScreen';
import GameScreen from './screens/GameScreen';
import LeaderboardScreen from './screens/LeaderboardScreen';
import ProfileScreen from './screens/ProfileScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator({initialRoute = 'Login'}) {
  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: {backgroundColor: COLORS.bgPrimary},
      }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Menu" component={MenuScreen} />
      <Stack.Screen
        name="Game"
        component={GameScreen}
        options={{gestureEnabled: false, animation: 'slide_from_right'}}
      />
      <Stack.Screen name="Leaderboard" component={LeaderboardScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
}
