import React from 'react';
import { StyleSheet, View } from 'react-native';
import { RetroColors } from '@/constants/colors';

interface LCDOverlayProps {
  children: React.ReactNode;
}

export default function LCDOverlay({ children }: LCDOverlayProps) {
  return (
    <View style={styles.shell}>
      {/* Top bezel */}
      <View style={styles.topBezel}>
        <View style={styles.speaker}>
          <View style={styles.speakerLine} />
          <View style={styles.speakerLine} />
          <View style={styles.speakerLine} />
        </View>
      </View>

      {/* Screen area */}
      <View style={styles.screenFrame}>
        <View style={styles.lcdContainer}>
          {children}
        </View>
      </View>

      {/* Bottom bezel with phone branding */}
      <View style={styles.bottomBezel}>
        <View style={styles.brandLine} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    backgroundColor: RetroColors.phoneOuter,
    borderRadius: 16,
    padding: 12,
    borderWidth: 2,
    borderColor: RetroColors.phoneBezel,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  topBezel: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  speaker: {
    width: 40,
    height: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  speakerLine: {
    width: 30,
    height: 1.5,
    backgroundColor: RetroColors.phoneButton,
    borderRadius: 1,
  },
  screenFrame: {
    backgroundColor: RetroColors.phoneInner,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: RetroColors.phoneBezel,
    padding: 6,
  },
  lcdContainer: {
    backgroundColor: RetroColors.retroBg,
    borderRadius: 2,
    overflow: 'hidden',
    position: 'relative',
  },
  bottomBezel: {
    alignItems: 'center',
    paddingTop: 8,
  },
  brandLine: {
    width: 24,
    height: 2,
    backgroundColor: RetroColors.phoneButton,
    borderRadius: 1,
  },
});
