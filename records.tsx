import { ScrollView, StyleSheet, Text, View } from 'react-native';
import RetroHeader from '@/components/RetroHeader';
import LCDOverlay from '@/components/LCDOverlay';
import { useHighScores, HighScore } from '@/hooks/useHighScores';
import { RetroColors } from '@/constants/colors';

export default function RecordsScreen() {
  const { scores, bestScore } = useHighScores();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.container}>
        <RetroHeader title="RECORDS" subtitle="HIGH SCORES" />
        <LCDOverlay>
          <View style={styles.content}>
            <View style={styles.bestBox}>
              <Text style={styles.bestLabel}>BEST</Text>
              <Text style={styles.bestValue}>{bestScore}</Text>
            </View>

            <View style={styles.divider} />

            {scores.length === 0 ? (
              <Text style={styles.empty}>NO RECORDS YET</Text>
            ) : (
              <View style={styles.list}>
                <View style={styles.listHeader}>
                  <Text style={[styles.colHeader, { flex: 1 }]}>#</Text>
                  <Text style={[styles.colHeader, { flex: 3 }]}>SCORE</Text>
                  <Text style={[styles.colHeader, { flex: 2 }]}>LVL</Text>
                  <Text style={[styles.colHeader, { flex: 3 }]}>DATE</Text>
                </View>
                {scores.map((s: HighScore, i: number) => (
                  <View key={i} style={styles.row}>
                    <Text style={[styles.colValue, { flex: 1, color: i === 0 ? RetroColors.retroPrimary : RetroColors.textSecondary }]}>
                      {i + 1}
                    </Text>
                    <Text style={[styles.colValue, { flex: 3, color: i === 0 ? RetroColors.retroPrimary : RetroColors.textSecondary }]}>
                      {s.score}
                    </Text>
                    <Text style={[styles.colValue, { flex: 2 }]}>
                      {s.level}
                    </Text>
                    <Text style={[styles.colValue, { flex: 3, fontSize: 7 }]}>
                      {s.date}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </LCDOverlay>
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
    gap: 12,
  },
  content: {
    padding: 12,
    gap: 10,
    minWidth: 280,
  },
  bestBox: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  bestLabel: {
    fontFamily: 'PressStart2P',
    fontSize: 8,
    color: RetroColors.textDim,
    letterSpacing: 2,
  },
  bestValue: {
    fontFamily: 'PressStart2P',
    fontSize: 24,
    color: RetroColors.retroPrimary,
    letterSpacing: 3,
  },
  divider: {
    height: 1,
    backgroundColor: RetroColors.retroDim,
  },
  empty: {
    fontFamily: 'PressStart2P',
    fontSize: 8,
    color: RetroColors.textDim,
    textAlign: 'center',
    paddingVertical: 20,
  },
  list: {
    gap: 4,
  },
  listHeader: {
    flexDirection: 'row',
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: RetroColors.retroDim,
  },
  colHeader: {
    fontFamily: 'PressStart2P',
    fontSize: 6,
    color: RetroColors.textDim,
    letterSpacing: 1,
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 3,
    borderBottomWidth: 0.5,
    borderBottomColor: RetroColors.retroDim,
  },
  colValue: {
    fontFamily: 'PressStart2P',
    fontSize: 8,
    color: RetroColors.textSecondary,
  },
});
