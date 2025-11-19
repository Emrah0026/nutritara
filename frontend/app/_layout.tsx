import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { initI18n } from '../utils/i18n';

export default function RootLayout() {
  useEffect(() => {
    initI18n();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack 
        screenOptions={{ 
          headerShown: false,
          animation: 'fade',
          animationDuration: 300,
        }}
      >
        <Stack.Screen 
          name="index" 
          options={{
            animation: 'fade',
          }}
        />
        <Stack.Screen 
          name="(tabs)" 
          options={{
            animation: 'slide_from_right',
            animationDuration: 400,
          }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
}