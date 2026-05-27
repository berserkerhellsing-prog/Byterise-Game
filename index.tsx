import { ScrollView, StyleSheet, Text, View } from 'react-native';
import ByteRiseGame from '@/components/ByteRiseGame';
import LCDOverlay from '@/components/LCDOverlay';
import RetroHeader from '@/components/RetroHeader';
import { useHighScores } from '@/hooks/useHighScores';
import { RetroColors } from '@/constants/colors';

export default function PlayScreen() {
  const { addScore, bestScore } = useHighScores();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.container}>
        <RetroHeader title="BYTE RISE" subtitle="STACK THE BYTES" />
        <Text style={styles.best}>BEST: {bestScore}</Text>
        <LCDOverlay>
          <ByteRiseGame
            onGameOver={(score, perfects, level) => {
              addScore(score, perfects, level);
            }}
          />
        </LCDOverlay>
        <Text style={styles.hint}>TAP SCREEN OR USE BUTTONS</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    backgroundColor: RetroColors.darkBg,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  container: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  best: {
    fontFamily: 'PressStart2P',
    fontSize: 9,
    color: RetroColors.textSecondary,
    letterSpacing: 2,
  },
  hint: {
    fontFamily: 'PressStart2P',
    fontSize: 7,
    color: RetroColors.textDim,
    letterSpacing: 1,
  },
});
