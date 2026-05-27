import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/constants/game';

export interface GameSettings {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  showScanlines: boolean;
}

const DEFAULTS: GameSettings = {
  soundEnabled: true,
  vibrationEnabled: true,
  showScanlines: true,
};

export function useGameSettings() {
  const [settings, setSettings] = useState<GameSettings>(DEFAULTS);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
        if (raw) {
          setSettings({ ...DEFAULTS, ...JSON.parse(raw) });
        }
      } catch {}
    })();
  }, []);

  const updateSetting = useCallback(
    async <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
      const updated = { ...settings, [key]: value };
      setSettings(updated);
      try {
        await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
      } catch {}
    },
    [settings]
  );

  return { settings, updateSetting };
}
