/**
 * TapGo — LeaderboardScreen
 *
 * Global ranking top 50 + current player position.
 */
import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import {COLORS, FONTS, SPACING, RADIUS} from '../../utils/constants';
import {getLeaderboard} from '../../api/scores';
import {getPlayerData} from '../../utils/storage';
import LeaderboardRow from '../../components/LeaderboardRow';
import Loading from '../../components/Loading';

export default function LeaderboardScreen({navigation}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [playerId, setPlayerId] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [lb, player] = await Promise.all([
        getLeaderboard(50),
        getPlayerData(),
      ]);
      setData(lb);
      setPlayerId(player?.id);
    } catch (err) {
      // Offline — show empty
      setData({leaderboard: []});
    }
  }, []);

  useEffect(() => {
    fetchData().finally(() => setLoading(false));
  }, [fetchData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  if (loading) return <Loading message="Cargando ranking…" />;

  const leaderboard = data?.leaderboard || [];
  const playerRank = data?.player_rank;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgPrimary} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={styles.title}>🏆 Ranking Global</Text>
      </View>

      {/* Player's own rank card */}
      {playerRank && (
        <View style={styles.playerCard}>
          <Text style={styles.playerCardLabel}>Tu posición</Text>
          <LeaderboardRow
            rank={playerRank.rank}
            nick={playerRank.nick}
            score={playerRank.best_score}
            isCurrentPlayer
          />
        </View>
      )}

      {/* Leaderboard list */}
      <FlatList
        data={leaderboard}
        keyExtractor={(item, i) => `lb-${i}`}
        renderItem={({item}) => (
          <LeaderboardRow
            rank={item.rank}
            nick={item.nick}
            score={item.best_score}
            isCurrentPlayer={item.player_id === playerId}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.coral}
            colors={[COLORS.coral]}
          />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>No hay puntuaciones aún. ¡Sé el primero!</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  header: {
    paddingTop: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  backBtn: {
    marginBottom: SPACING.sm,
  },
  backText: {
    fontSize: FONTS.body,
    color: COLORS.coral,
    fontWeight: '600',
  },
  title: {
    fontSize: FONTS.subtitle,
    fontWeight: '800',
    color: COLORS.dark,
  },
  playerCard: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  playerCardLabel: {
    fontSize: FONTS.caption,
    color: COLORS.grey,
    fontWeight: '600',
    marginBottom: SPACING.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  list: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  empty: {
    textAlign: 'center',
    color: COLORS.grey,
    fontSize: FONTS.body,
    marginTop: SPACING.xxl,
  },
});
