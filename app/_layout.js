import { useEffect, useRef } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useFonts, Fraunces_500Medium, Fraunces_600SemiBold } from "@expo-google-fonts/fraunces";
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from "@expo-google-fonts/inter";
import { useStore } from "../src/store/useStore";
import { colors } from "../src/lib/theme";
import { configureHandler, syncReminders } from "../src/lib/notifications";

SplashScreen.preventAutoHideAsync();
configureHandler();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Fraunces_500Medium,
    Fraunces_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });
  const ready = useStore((s) => s.ready);
  const bootstrap = useStore((s) => s.bootstrap);
  const session = useStore((s) => s.session);
  const messages = useStore((s) => s.data.messages);
  const didSync = useRef(false);

  useEffect(() => {
    bootstrap();
  }, []);

  useEffect(() => {
    if (session && !didSync.current) {
      didSync.current = true;
      syncReminders(messages);
    }
    if (!session) didSync.current = false;
  }, [session, messages]);

  const fontsDone = fontsLoaded || fontError;

  useEffect(() => {
    if (fontsDone && ready) SplashScreen.hideAsync();
  }, [fontsDone, ready]);

  if (!fontsDone || !ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.parchment } }}>
          <Stack.Screen name="add" options={{ presentation: "modal" }} />
          <Stack.Screen name="messenger" options={{ presentation: "modal" }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
