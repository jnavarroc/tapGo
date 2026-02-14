/**
 * TapGo — Card component
 *
 * A pastel container card with shadow used in menus, profile, etc.
 */
import React from 'react';
import {View, StyleSheet} from 'react-native';
import {COLORS, RADIUS, SPACING} from '../utils/constants';

export default function Card({children, style}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginVertical: SPACING.sm,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
});
