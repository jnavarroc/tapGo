/**
 * TapGo — App root component
 *
 * Sets up React Navigation and checks initial auth state
 * to decide whether to show Login or Menu.
 */
import React, {useEffect, useState} from 'react';
import {StatusBar} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import AppNavigator from './app/navigation';
import {getToken} from './utils/storage';
import {COLORS} from './utils/constants';
import Loading from './components/Loading';

// ── Configure Google Sign-In (if available) ────────────
try {
  const {GoogleSignin} = require('@react-native-google-signin/google-signin');
  GoogleSignin.configure({
    // Replace with your actual webClientId from Google Cloud Console
    webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
    offlineAccess: false,
  });
} catch {
  // Google Sign-In not linked — skip
}

export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    // Check if we have a stored JWT → go straight to Menu
    (async () => {
      const token = await getToken();
      setInitialRoute(token ? 'Menu' : 'Login');
    })();
  }, []);

  if (!initialRoute) {
    return <Loading message="Iniciando…" />;
  }

  return (
    <NavigationContainer>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.bgPrimary}
        translucent={false}
      />
      <AppNavigator initialRoute={initialRoute} />
    </NavigationContainer>
  );
}
