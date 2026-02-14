/**
 * TapGo — LoginScreen
 *
 * OAuth social login with Google and Facebook.
 * On success, navigates to Menu and resets stack.
 */
import React, {useState, useCallback} from 'react';
import {View, Text, StyleSheet, Alert, Image, StatusBar} from 'react-native';
import {COLORS, FONTS, SPACING} from '../../utils/constants';
import PastelButton from '../../components/PastelButton';
import {login} from '../../api/auth';

// Lazy-require native SDKs so the app doesn't crash if not linked
let GoogleSignin, statusCodes;
try {
  const gsi = require('@react-native-google-signin/google-signin');
  GoogleSignin = gsi.GoogleSignin;
  statusCodes = gsi.statusCodes;
} catch {}

let LoginManager, AccessToken;
try {
  const fb = require('react-native-fbsdk-next');
  LoginManager = fb.LoginManager;
  AccessToken = fb.AccessToken;
} catch {}

export default function LoginScreen({navigation}) {
  const [loading, setLoading] = useState(null); // 'google' | 'facebook' | null

  // ── Google Sign-In ───────────────────────────────────
  const handleGoogle = useCallback(async () => {
    if (!GoogleSignin) {
      Alert.alert('Error', 'Google Sign-In no disponible');
      return;
    }
    try {
      setLoading('google');
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.idToken || userInfo.data?.idToken;

      if (!idToken) {
        throw new Error('No se obtuvo el token de Google');
      }

      await login('google', idToken);
      navigation.reset({index: 0, routes: [{name: 'Menu'}]});
    } catch (err) {
      if (err.code === statusCodes?.SIGN_IN_CANCELLED) {
        // User cancelled — do nothing
      } else {
        Alert.alert('Error', err.message || 'Error al iniciar sesión con Google');
      }
    } finally {
      setLoading(null);
    }
  }, [navigation]);

  // ── Facebook Login ───────────────────────────────────
  const handleFacebook = useCallback(async () => {
    if (!LoginManager) {
      Alert.alert('Error', 'Facebook Login no disponible');
      return;
    }
    try {
      setLoading('facebook');
      const result = await LoginManager.logInWithPermissions(['public_profile']);
      if (result.isCancelled) {
        return;
      }
      const tokenData = await AccessToken.getCurrentAccessToken();
      if (!tokenData) {
        throw new Error('No se obtuvo el token de Facebook');
      }

      await login('facebook', tokenData.accessToken);
      navigation.reset({index: 0, routes: [{name: 'Menu'}]});
    } catch (err) {
      Alert.alert('Error', err.message || 'Error al iniciar sesión con Facebook');
    } finally {
      setLoading(null);
    }
  }, [navigation]);

  // ── Skip login (dev mode) ───────────────────────────
  const handleSkip = useCallback(() => {
    navigation.reset({index: 0, routes: [{name: 'Menu'}]});
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgPrimary} />

      {/* Logo area */}
      <View style={styles.logoArea}>
        <Text style={styles.logoEmoji}>🎮</Text>
        <Text style={styles.title}>TapGo</Text>
        <Text style={styles.subtitle}>¡Toca, esquiva, avanza!</Text>
      </View>

      {/* Buttons */}
      <View style={styles.buttons}>
        <PastelButton
          title="Continuar con Google"
          icon="G"
          color={COLORS.white}
          textColor={COLORS.dark}
          onPress={handleGoogle}
          loading={loading === 'google'}
          disabled={loading !== null}
          style={styles.googleBtn}
        />

        <PastelButton
          title="Continuar con Facebook"
          icon="f"
          color="#4267B2"
          textColor={COLORS.white}
          onPress={handleFacebook}
          loading={loading === 'facebook'}
          disabled={loading !== null}
          style={styles.fbBtn}
        />

        {__DEV__ && (
          <PastelButton
            title="Saltar (dev)"
            color={COLORS.greyLight}
            textColor={COLORS.greyDark}
            onPress={handleSkip}
            small
            style={styles.skipBtn}
          />
        )}
      </View>

      <Text style={styles.footer}>
        Solo usamos tu nombre público para el ranking.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  logoArea: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  logoEmoji: {
    fontSize: 80,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.title + 8,
    fontWeight: '900',
    color: COLORS.coral,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: FONTS.body,
    color: COLORS.grey,
    marginTop: SPACING.xs,
  },
  buttons: {
    width: '100%',
    alignItems: 'center',
    gap: SPACING.md,
  },
  googleBtn: {
    borderWidth: 1,
    borderColor: COLORS.greyLight,
  },
  fbBtn: {},
  skipBtn: {
    marginTop: SPACING.md,
  },
  footer: {
    position: 'absolute',
    bottom: SPACING.xxl,
    fontSize: FONTS.small,
    color: COLORS.grey,
    textAlign: 'center',
  },
});
