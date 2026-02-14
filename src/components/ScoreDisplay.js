/**
 * TapGo — ScoreDisplay component
 *
 * Shows current score during gameplay, or final score on result screen.
 */
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {COLORS, FONTS, SPACING} from '../utils/constants';
import {formatNumber} from '../utils/helpers';

export default function ScoreDisplay({score, label, large = false, style}) {
  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <Text style={[styles.score, large && styles.scoreLarge]}>
        {formatNumber(score)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: SPACING.sm,
  },
  label: {
    fontSize: FONTS.caption,
    color: COLORS.grey,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  score: {
    fontSize: FONTS.heading,
    fontWeight: '800',
    color: COLORS.dark,
  },
  scoreLarge: {
    fontSize: FONTS.title,
  },
});
