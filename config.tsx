import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import RetroHeader from '@/components/RetroHeader';
import LCDOverlay from '@/components/LCDOverlay';
import { useGameSettings } from '@/hooks/useGameSettings';
import { SoundFX } from '@/utils/audio';
import { RetroColors } from '@/constants/colors';

export default function ConfigScreen() {
  const { settings, updateSetting } = useGameSettings();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.container}>
        <RetroHeader title="CONFIG" subtitle="SETTINGS" />
        <LCDOverlay>
          <View style={styles.content}>
            <SettingRow
              label="SOUND FX"
              value={settings.soundEnabled}
              onToggle={(v) => {
                updateSetting('soundEnabled', v);
                SoundFX.setEnabled(v);
              }}
            />
            <SettingRow
              label="VIBRATION"
              value={settings.vibrationEnabled}
              onToggle={(v) => updateSetting('vibrationEnabled', v)}
            />
            <SettingRow
              label="SCANLINES"
              value={settings.showScanlines}
              onToggle={(v) => updateSetting('showScanlines', v)}
            />

            <View style={styles.divider} />

            <View style={styles.infoSection}>
              <Text style={styles.infoTitle}>BYTE RISE v1.0</Text>
              <Text style={styles.infoText}>INSPIRED BY CLASSIC</Text>
              <Text style={styles.infoText}>MOBILE PHONE GAMES</Text>
              <Text style={styles.infoText}>OF THE EARLY 2000s</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.controlsInfo}>
              <Text style={styles.infoTitle}>CONTROLS</Text>
              <Text style={styles.infoText}>LEFT/RIGHT - MOVE</Text>
              <Text style={styles.infoText}>DROP/SCREEN TAP - PLACE</Text>
              <Text style={styles.infoText}>STACK PERFECTLY FOR</Text>
              <Text style={styles.infoText}>COMBO BONUS!</Text>
            </View>
          </View>
        </LCDOverlay>
      </View>
    </ScrollView>
  );
}

function SettingRow({
  label,
  value,
  onToggle,
}: {
  label: string;
  value: boolean;
  onToggle: (v: boolean) => void;
}) {
  return (
    <View style={settingStyles.row}>
      <Text style={settingStyles.label}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{
          false: RetroColors.phoneButton,
          true: RetroColors.retroDim,
        }}
        thumbColor={value ? RetroColors.retroPrimary : RetroColors.textDim}
      />
    </View>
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
    padding: 16,
    gap: 14,
    minWidth: 280,
  },
  divider: {
    height: 1,
    backgroundColor: RetroColors.retroDim,
  },
  infoSection: {
    alignItems: 'center',
    gap: 4,
  },
  infoTitle: {
    fontFamily: 'PressStart2P',
    fontSize: 8,
    color: RetroColors.retroPrimary,
    letterSpacing: 1,
    marginBottom: 4,
  },
  infoText: {
    fontFamily: 'PressStart2P',
    fontSize: 7,
    color: RetroColors.textSecondary,
    letterSpacing: 1,
  },
  controlsInfo: {
    alignItems: 'center',
    gap: 4,
  },
});

const settingStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  label: {
    fontFamily: 'PressStart2P',
    fontSize: 9,
    color: RetroColors.textPrimary,
    letterSpacing: 1,
  },
});
