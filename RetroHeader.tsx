import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RetroColors } from '@/constants/colors';

interface RetroHeaderProps {
  title: string;
  subtitle?: string;
}

export default function RetroHeader({ title, subtitle }: RetroHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.decoLine} />
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      <View style={styles.decoLine} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  title: {
    fontFamily: 'PressStart2P',
    fontSize: 14,
    color: RetroColors.retroPrimary,
    letterSpacing: 3,
  },
  subtitle: {
    fontFamily: 'PressStart2P',
    fontSize: 7,
    color: RetroColors.textSecondary,
    letterSpacing: 2,
  },
  decoLine: {
    width: 60,
    height: 1,
    backgroundColor: RetroColors.retroDim,
  },
});
