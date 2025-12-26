import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="swipe" />
          <Stack.Screen name="review" />
          <Stack.Screen name="stats" />
          <Stack.Screen name="albums" />
          <Stack.Screen name="enhance" />
        </Stack>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

