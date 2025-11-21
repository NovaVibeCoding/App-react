import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { View } from "react-native";
import { theme } from "../theme";
import { usePronoteStore } from "../stores/pronote.store";
import { useSettingsStore } from "../stores/settings.store";
import { ReconnectionBadge } from "../components/ReconnectionBadge";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack
      screenOptions={{
        headerBackTitle: "Back",
        headerStyle: {
          backgroundColor: theme.colors.bg.light,
        },
        headerTintColor: theme.colors.text.primary,
        headerTitleStyle: {
          fontWeight: "700" as const,
        },
        contentStyle: {
          backgroundColor: theme.colors.bg.light,
        },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen 
        name="settings" 
        options={{ 
          presentation: "card",
          headerShown: false,
        }} 
      />
      <Stack.Screen 
        name="customization" 
        options={{ 
          presentation: "card",
          headerShown: false,
        }} 
      />
      <Stack.Screen 
        name="ai-settings" 
        options={{ 
          presentation: "card",
          headerShown: false,
        }} 
      />
    </Stack>
  );
}

function useBootFlow() {
  const [isReady, setIsReady] = useState(false);
  const { bootOnce, sessionId, error, data } = usePronoteStore();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    async function boot() {
      console.log("[Boot] Starting boot flow...");
      await useSettingsStore.getState().loadSettings();
      await bootOnce();
      
      const state = usePronoteStore.getState();
      
      if (state.sessionId && state.data) {
        console.log("[Boot] Session and data available");
        setIsReady(true);
        await SplashScreen.hideAsync();
        
        const inAuthGroup = segments[0] === "(tabs)";
        const inAllowedRoute = segments[0] === "settings" || segments[0] === "customization" || segments[0] === "ai-settings";
        if (!inAuthGroup && !inAllowedRoute) {
          router.replace("/(tabs)/dashboard");
        }
      } else {
        console.log("[Boot] No session or data. Going to login.");
        setIsReady(true);
        await SplashScreen.hideAsync();
        
        const inAuthGroup = segments[0] === "(tabs)";
        if (inAuthGroup) {
          router.replace("/login");
        }
      }
    }

    boot();
  }, [bootOnce, router, segments]);

  useEffect(() => {
    if (error === "session_expired" && isReady) {
      console.log("[Boot] Session expired. Redirecting to login.");
      router.replace("/login");
    }
  }, [error, isReady, router]);

  useEffect(() => {
    if (data && sessionId && isReady) {
      const onLogin = segments[segments.length - 1] === "login";
      
      if (onLogin) {
        console.log("[Boot] Logged in, redirecting to dashboard.");
        router.replace("/(tabs)/dashboard");
      }
    }
  }, [data, sessionId, isReady, segments, router]);

  return isReady;
}

export default function RootLayout() {
  const isReady = useBootFlow();

  if (!isReady) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={{ flex: 1, backgroundColor: theme.colors.bg.light }}>
          <ReconnectionBadge />
          <RootLayoutNav />
        </View>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
