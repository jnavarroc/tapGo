/**
 * TapGo — Loading overlay
 */
import React from 'react';
import {View, ActivityIndicator, Text, StyleSheet} from 'react-native';
import {COLORS, FONTS} from '../utils/constants';

export default function Loading({message = 'Cargando…'}) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLORS.coral} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.bgPrimary,
  },
  text: {
    marginTop: 12,
    fontSize: FONTS.body,
    color: COLORS.grey,
  },
});
