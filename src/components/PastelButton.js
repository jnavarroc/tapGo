/**
 * TapGo — PastelButton component
 *
 * A rounded, pastel-coloured pressable button used across all screens.
 */
import React from 'react';
import {TouchableOpacity, Text, StyleSheet, ActivityIndicator} from 'react-native';
import {COLORS, FONTS, RADIUS, SPACING} from '../utils/constants';

export default function PastelButton({
  title,
  onPress,
  color = COLORS.coral,
  textColor = COLORS.white,
  icon,
  loading = false,
  disabled = false,
  style,
  small = false,
}) {
  return (
    <TouchableOpacity
      style={[
        styles.btn,
        {backgroundColor: color},
        small && styles.btnSmall,
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {icon && <Text style={[styles.icon, {color: textColor}]}>{icon}</Text>}
          <Text
            style={[
              styles.text,
              {color: textColor},
              small && styles.textSmall,
            ]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.xl,
    minWidth: 180,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  btnSmall: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    minWidth: 120,
  },
  disabled: {
    opacity: 0.5,
  },
  icon: {
    fontSize: FONTS.heading,
    marginRight: SPACING.sm,
  },
  text: {
    fontSize: FONTS.body,
    fontWeight: '700',
    textAlign: 'center',
  },
  textSmall: {
    fontSize: FONTS.caption,
  },
});
