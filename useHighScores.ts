import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/constants/game';

export interface HighScore {
  score: number;
  date: string;
  perfects: number;
  level: number;
}

const MAX_SCORES = 10;

export function useHighScores() {
  const [scores, setScores] = useState<HighScore[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEYS.HIGH_SCORES);
        if (raw) {
          setScores(JSON.parse(raw));
        }
      } catch {}
    })();
  }, []);

  const addScore = useCallback(
    async (score: number, perfects: number, level: number) => {
      const entry: HighScore = {
        score,
        perfects,
        level,
        date: new Date().toLocaleDateString(),
      };

      const updated = [...scores, entry]
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_SCORES);

      setScores(updated);
      try {
        await AsyncStorage.setItem(STORAGE_KEYS.HIGH_SCORES, JSON.stringify(updated));
      } catch {}
    },
    [scores]
  );

  const bestScore = scores.length > 0 ? scores[0].score : 0;

  return { scores, addScore, bestScore };
}
