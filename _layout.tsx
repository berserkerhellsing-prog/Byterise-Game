import { Tabs } from 'expo-router';
import { Gamepad2, Trophy, Settings } from 'lucide-react-native';
import { RetroColors } from '@/constants/colors';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: RetroColors.phoneOuter,
          borderTopColor: RetroColors.phoneBezel,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarActiveTintColor: RetroColors.retroPrimary,
        tabBarInactiveTintColor: RetroColors.textDim,
        tabBarLabelStyle: {
          fontFamily: 'PressStart2P',
          fontSize: 8,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'PLAY',
          tabBarIcon: ({ size, color }) => (
            <Gamepad2 size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="records"
        options={{
          title: 'RECORDS',
          tabBarIcon: ({ size, color }) => (
            <Trophy size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="config"
        options={{
          title: 'CONFIG',
          tabBarIcon: ({ size, color }) => (
            <Settings size={size} color={color} strokeWidth={2} />
          ),
        }}
      />
    </Tabs>
  );
}
