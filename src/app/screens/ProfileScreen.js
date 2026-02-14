/**
 * TapGo — ProfileScreen
 *
 * Shows nick (editable), stats, ranking position, recent scores.
 */
import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
  StatusBar,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {COLORS, FONTS, SPACING, RADIUS} from '../../utils/constants';
import {getProfile, updateNick} from '../../api/scores';
import {setToken, setPlayerData, getPlayerData} from '../../utils/storage';
import {logout} from '../../api/auth';
import {formatNumber, ordinal} from '../../utils/helpers';
import Card from '../../components/Card';
import PastelButton from '../../components/PastelButton';
import Loading from '../../components/Loading';

export default function ProfileScreen({navigation}) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [nick, setNick] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      const data = await getProfile();
      setProfile(data);
      setNick(data.player?.nick || '');
    } catch {
      // Offline — load from storage
      const p = await getPlayerData();
      if (p) {
        setProfile({player: p, stats: {}, recent_scores: [], global_rank: {}});
        setNick(p.nick || '');
      }
    }
  }, []);

  useEffect(() => {
    fetchProfile().finally(() => setLoading(false));
  }, [fetchProfile]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchProfile();
    setRefreshing(false);
  }, [fetchProfile]);

  const handleSaveNick = useCallback(async () => {
    const trimmed = nick.trim();
    if (!trimmed || trimmed.length < 2) {
      Alert.alert('Error', 'El nick debe tener al menos 2 caracteres');
      return;
    }
    try {
      setSaving(true);
      const res = await updateNick(trimmed);
      // Backend returns new JWT + updated player
      if (res.token) await setToken(res.token);
      if (res.player) await setPlayerData(res.player);
      setProfile(prev => ({...prev, player: res.player}));
      setEditing(false);
      Alert.alert('✓', 'Nick actualizado');
    } catch (err) {
      Alert.alert('Error', err.message || 'No se pudo actualizar el nick');
    } finally {
      setSaving(false);
    }
  }, [nick]);

  const handleLogout = useCallback(async () => {
    Alert.alert('Cerrar sesión', '¿Seguro?', [
      {text: 'Cancelar', style: 'cancel'},
      {
        text: 'Salir',
        style: 'destructive',
        onPress: async () => {
          await logout();
          navigation.reset({index: 0, routes: [{name: 'Login'}]});
        },
      },
    ]);
  }, [navigation]);

  if (loading) return <Loading message="Cargando perfil…" />;

  const stats = profile?.stats || {};
  const rank = profile?.global_rank;
  const recent = profile?.recent_scores || [];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={COLORS.coral}
          colors={[COLORS.coral]}
        />
      }>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bgPrimary} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={styles.title}>👤 Perfil</Text>
      </View>

      {/* Nick */}
      <Card>
        <Text style={styles.label}>Nick</Text>
        {editing ? (
          <View style={styles.nickEdit}>
            <TextInput
              style={styles.nickInput}
              value={nick}
              onChangeText={setNick}
              maxLength={20}
              autoFocus
              placeholder="Tu nick"
            />
            <PastelButton title="Guardar" small onPress={handleSaveNick} loading={saving} />
            <PastelButton
              title="✕"
              small
              color={COLORS.greyLight}
              textColor={COLORS.greyDark}
              onPress={() => {
                setNick(profile?.player?.nick || '');
                setEditing(false);
              }}
            />
          </View>
        ) : (
          <TouchableOpacity onPress={() => setEditing(true)} style={styles.nickRow}>
            <Text style={styles.nickValue}>{profile?.player?.nick || 'Sin nick'}</Text>
            <Text style={styles.editIcon}>✏️</Text>
          </TouchableOpacity>
        )}
      </Card>

      {/* Stats */}
      <Card>
        <Text style={styles.label}>Estadísticas</Text>
        <View style={styles.statsGrid}>
          <StatItem label="Partidas" value={formatNumber(stats.games_played)} />
          <StatItem label="Mejor" value={formatNumber(stats.best_score)} color={COLORS.goldDark} />
          <StatItem label="Promedio" value={formatNumber(Math.round(stats.avg_score || 0))} />
          {rank?.rank && (
            <StatItem label="Ranking" value={ordinal(rank.rank)} color={COLORS.coral} />
          )}
        </View>
      </Card>

      {/* Recent scores */}
      {recent.length > 0 && (
        <Card>
          <Text style={styles.label}>Últimas partidas</Text>
          {recent.map((s, i) => (
            <View key={i} style={styles.scoreRow}>
              <Text style={styles.scoreDate}>
                {new Date(s.played_at).toLocaleDateString('es-ES')}
              </Text>
              <Text style={styles.scoreValue}>{formatNumber(s.score)}</Text>
            </View>
          ))}
        </Card>
      )}

      {/* Logout */}
      <PastelButton
        title="Cerrar sesión"
        color={COLORS.red}
        onPress={handleLogout}
        style={{marginTop: SPACING.lg, alignSelf: 'center'}}
      />
    </ScrollView>
  );
}

function StatItem({label, value, color = COLORS.dark}) {
  return (
    <View style={styles.statItem}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, {color}]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
  },
  content: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl + 20,
  },
  header: {
    paddingTop: SPACING.xxl,
    marginBottom: SPACING.md,
  },
  backText: {
    fontSize: FONTS.body,
    color: COLORS.coral,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  title: {
    fontSize: FONTS.subtitle,
    fontWeight: '800',
    color: COLORS.dark,
  },
  label: {
    fontSize: FONTS.caption,
    color: COLORS.grey,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.sm,
  },
  nickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nickValue: {
    fontSize: FONTS.heading,
    fontWeight: '700',
    color: COLORS.dark,
  },
  editIcon: {
    fontSize: 18,
  },
  nickEdit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  nickInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.greyLight,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    fontSize: FONTS.body,
    color: COLORS.dark,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
  },
  statItem: {
    width: '45%',
    alignItems: 'center',
    padding: SPACING.sm,
    backgroundColor: COLORS.bgPrimary,
    borderRadius: RADIUS.md,
  },
  statLabel: {
    fontSize: FONTS.small,
    color: COLORS.grey,
    marginBottom: 2,
  },
  statValue: {
    fontSize: FONTS.heading,
    fontWeight: '800',
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.greyLight,
  },
  scoreDate: {
    fontSize: FONTS.caption,
    color: COLORS.grey,
  },
  scoreValue: {
    fontSize: FONTS.body,
    fontWeight: '700',
    color: COLORS.coral,
  },
});
