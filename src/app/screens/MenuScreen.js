/**
 * TapGo — MenuScreen
 *
 * Main menu: Play, Leaderboard, Profile buttons.
 * Shows player nick and best score if logged in.
 */
import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, StatusBar} from 'react-native';
import {COLORS, FONTS, SPACING} from '../../utils/constants';
import {getPlayerData} from '../../utils/storage';
import {getLocalHighScore} from '../../utils/storage';
import {formatNumber} from '../../utils/helpers';
import PastelButton from '../../components/PastelButton';

export default function MenuScreen({navigation}) {
  const [player, setPlayer] = useState(null);
  const [highScore, setHighScore] = useState(0);

  useEffect(() => {
    const load = async () => {
      const p = await getPlayerData();
      const hs = await getLocalHighScore();
      setPlayer(p);
      setHighScore(hs);
    };
    const unsub = navigation.addListener('focus', load);
    return unsub;
  }, [navigation]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgPrimary} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>TapGo</Text>
        {player && (
          <Text style={styles.welcome}>
            Hola, <Text style={styles.nick}>{player.nick || 'Jugador'}</Text>
          </Text>
        )}
        {highScore > 0 && (
          <Text style={styles.best}>
            Mejor: <Text style={styles.bestValue}>{formatNumber(highScore)}</Text>
          </Text>
        )}
      </View>

      {/* Character preview */}
      <View style={styles.characterArea}>
        <Text style={styles.characterEmoji}>🏃</Text>
      </View>

      {/* Menu buttons */}
      <View style={styles.buttons}>
        <PastelButton
          title="¡Jugar!"
          icon="▶"
          color={COLORS.coral}
          onPress={() => navigation.navigate('Game')}
        />

        <PastelButton
          title="Ranking"
          icon="🏆"
          color={COLORS.blue}
          textColor={COLORS.dark}
          onPress={() => navigation.navigate('Leaderboard')}
        />

        <PastelButton
          title="Perfil"
          icon="👤"
          color={COLORS.lavender}
          textColor={COLORS.dark}
          onPress={() => navigation.navigate('Profile')}
        />
      </View>

      <Text style={styles.version}>v1.0.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  logo: {
    fontSize: FONTS.title + 4,
    fontWeight: '900',
    color: COLORS.coral,
    letterSpacing: 2,
  },
  welcome: {
    fontSize: FONTS.body,
    color: COLORS.greyDark,
    marginTop: SPACING.xs,
  },
  nick: {
    fontWeight: '700',
    color: COLORS.dark,
  },
  best: {
    fontSize: FONTS.caption,
    color: COLORS.grey,
    marginTop: 4,
  },
  bestValue: {
    fontWeight: '700',
    color: COLORS.goldDark,
  },
  characterArea: {
    marginVertical: SPACING.lg,
  },
  characterEmoji: {
    fontSize: 80,
  },
  buttons: {
    width: '100%',
    alignItems: 'center',
    gap: SPACING.md,
  },
  version: {
    position: 'absolute',
    bottom: SPACING.lg,
    fontSize: FONTS.small,
    color: COLORS.greyLight,
  },
});
