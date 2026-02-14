/**
 * TapGo — GameScreen
 *
 * Mounts a WebView running the LittleJS game engine.
 * Communication: postMessage/onMessage with protocol:
 *   RN → Game:  { type: 'TAP' }
 *   Game → RN:  { type: 'SCORE', value: n }
 *   Game → RN:  { type: 'GAME_OVER', score: n }
 */
import React, {useRef, useCallback, useState} from 'react';
import {
  View,
  StyleSheet,
  TouchableWithoutFeedback,
  StatusBar,
  Text,
  Alert,
  BackHandler,
} from 'react-native';
import {WebView} from 'react-native-webview';
import {useFocusEffect} from '@react-navigation/native';
import {COLORS, FONTS, SPACING} from '../../utils/constants';
import {submitScore} from '../../api/scores';
import {getLocalHighScore, setLocalHighScore} from '../../utils/storage';
import {getToken} from '../../utils/storage';
import {formatNumber} from '../../utils/helpers';
import {safeJsonParse} from '../../utils/helpers';
import PastelButton from '../../components/PastelButton';
import ScoreDisplay from '../../components/ScoreDisplay';
import gameHtml from '../../game/gameHtml';

export default function GameScreen({navigation}) {
  const webviewRef = useRef(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [isPersonalBest, setIsPersonalBest] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Block hardware back during gameplay
  useFocusEffect(
    useCallback(() => {
      const onBack = () => {
        if (!gameOver) {
          return true; // prevent back
        }
        return false;
      };
      const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
      return () => sub.remove();
    }, [gameOver]),
  );

  // Handle tap → send to WebView
  const handleTap = useCallback(() => {
    if (gameOver) return;
    webviewRef.current?.postMessage(JSON.stringify({type: 'TAP'}));
  }, [gameOver]);

  // Handle messages from game engine
  const handleMessage = useCallback(
    async (event) => {
      const data = safeJsonParse(event.nativeEvent.data);
      if (!data) return;

      switch (data.type) {
        case 'SCORE':
          setScore(data.value || 0);
          break;

        case 'GAME_OVER': {
          const s = data.score || 0;
          setFinalScore(s);
          setGameOver(true);

          // Check local high score
          const prev = await getLocalHighScore();
          if (s > prev) {
            await setLocalHighScore(s);
            setIsPersonalBest(true);
          }

          // Submit to backend if authenticated
          const token = await getToken();
          if (token) {
            try {
              setSubmitting(true);
              await submitScore(s, data.distance || 0);
            } catch {
              // Silently fail — score saved locally
            } finally {
              setSubmitting(false);
            }
          }
          break;
        }
      }
    },
    [],
  );

  // Restart game
  const handleRestart = useCallback(() => {
    setScore(0);
    setFinalScore(0);
    setGameOver(false);
    setIsPersonalBest(false);
    webviewRef.current?.reload();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      {/* WebView game */}
      <TouchableWithoutFeedback onPress={handleTap}>
        <View style={styles.gameWrapper}>
          <WebView
            ref={webviewRef}
            originWhitelist={['*']}
            source={{html: gameHtml}}
            style={styles.webview}
            javaScriptEnabled
            domStorageEnabled
            scrollEnabled={false}
            bounces={false}
            onMessage={handleMessage}
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
          />
        </View>
      </TouchableWithoutFeedback>

      {/* HUD — current score */}
      {!gameOver && (
        <View style={styles.hud} pointerEvents="none">
          <ScoreDisplay score={score} />
        </View>
      )}

      {/* Game Over overlay */}
      {gameOver && (
        <View style={styles.overlay}>
          <View style={styles.resultCard}>
            <Text style={styles.gameOverText}>¡Game Over!</Text>
            {isPersonalBest && (
              <Text style={styles.personalBest}>🌟 ¡Nuevo récord! 🌟</Text>
            )}
            <ScoreDisplay score={finalScore} label="Puntuación" large />

            <View style={styles.resultButtons}>
              <PastelButton
                title="Reintentar"
                icon="🔄"
                color={COLORS.coral}
                onPress={handleRestart}
              />
              <PastelButton
                title="Ranking"
                icon="🏆"
                color={COLORS.blue}
                textColor={COLORS.dark}
                onPress={() => navigation.navigate('Leaderboard')}
                small
              />
              <PastelButton
                title="Menú"
                icon="🏠"
                color={COLORS.lavender}
                textColor={COLORS.dark}
                onPress={() => navigation.navigate('Menu')}
                small
              />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  gameWrapper: {
    flex: 1,
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  hud: {
    position: 'absolute',
    top: SPACING.xxl,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.bgOverlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  resultCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 24,
    padding: SPACING.xl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  gameOverText: {
    fontSize: FONTS.subtitle,
    fontWeight: '800',
    color: COLORS.dark,
    marginBottom: SPACING.xs,
  },
  personalBest: {
    fontSize: FONTS.body,
    color: COLORS.goldDark,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  resultButtons: {
    width: '100%',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
});
