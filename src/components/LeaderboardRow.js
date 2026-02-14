/**
 * TapGo — Leaderboard row component
 */
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {COLORS, FONTS, SPACING, RADIUS} from '../utils/constants';
import {formatNumber, ordinal, truncate} from '../utils/helpers';

const MEDAL_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32']; // gold, silver, bronze

export default function LeaderboardRow({rank, nick, score, isCurrentPlayer = false}) {
  const hasMedal = rank <= 3;

  return (
    <View style={[styles.row, isCurrentPlayer && styles.highlight]}>
      <View style={[styles.rankBadge, hasMedal && {backgroundColor: MEDAL_COLORS[rank - 1]}]}>
        <Text style={[styles.rankText, hasMedal && styles.rankMedal]}>
          {ordinal(rank)}
        </Text>
      </View>

      <Text style={[styles.nick, isCurrentPlayer && styles.nickBold]} numberOfLines={1}>
        {truncate(nick, 16)}
      </Text>

      <Text style={styles.score}>{formatNumber(score)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    marginVertical: 2,
  },
  highlight: {
    backgroundColor: COLORS.coralLight,
  },
  rankBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.greyLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  rankText: {
    fontSize: FONTS.caption,
    fontWeight: '700',
    color: COLORS.greyDark,
  },
  rankMedal: {
    color: COLORS.white,
  },
  nick: {
    flex: 1,
    fontSize: FONTS.body,
    color: COLORS.dark,
  },
  nickBold: {
    fontWeight: '700',
  },
  score: {
    fontSize: FONTS.body,
    fontWeight: '700',
    color: COLORS.coral,
    marginLeft: SPACING.sm,
  },
});
