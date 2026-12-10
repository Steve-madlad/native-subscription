import { ClerkProvider, useAuth, useUser } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import * as SystemUI from "expo-system-ui";
import { useFonts } from "expo-font";
import { NavigationBar } from "expo-navigation-bar";
import { SplashScreen, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Platform, Text, View, useColorScheme } from "react-native";
import { PostHogProvider, usePostHog } from "posthog-react-native";
import { applyTheme, getPreference } from "@/lib/app-preferences";

import "@/global.css";

SplashScreen.preventAutoHideAsync();

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;
const posthogProjectToken =
  typeof Constants.expoConfig?.extra?.posthogProjectToken === "string"
    ? Constants.expoConfig.extra.posthogProjectToken.trim()
    : "";
const posthogHost =
  typeof Constants.expoConfig?.extra?.posthogHost === "string"
    ? Constants.expoConfig.extra.posthogHost.trim()
    : "";

if (!posthogProjectToken && __DEV__) {
  console.error(
    "POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once POSTHOG_PROJECT_TOKEN is configured",
  );
}

if (!publishableKey) {
  throw new Error("Add your Clerk Publishable Key to the .env file");
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const systemBackground = colorScheme === "dark" ? "#111827" : "#fff9e3";
  const [fontsLoaded, fontError] = useFonts({
    ...Ionicons.font,
    "sans-light": require("../../assets/fonts/PlusJakartaSans-Light.ttf"),
    "sans-regular": require("../../assets/fonts/PlusJakartaSans-Regular.ttf"),
    "sans-medium": require("../../assets/fonts/PlusJakartaSans-Medium.ttf"),
    "sans-bold": require("../../assets/fonts/PlusJakartaSans-Bold.ttf"),
    "sans-semibold": require("../../assets/fonts/PlusJakartaSans-SemiBold.ttf"),
    "sans-extrabold": require("../../assets/fonts/PlusJakartaSans-ExtraBold.ttf"),
  });

  useEffect(() => {
    if (fontError) {
      console.error("Failed to load app fonts:", fontError);
    }
  }, [fontError]);

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(systemBackground).catch((error) => {
      console.warn("Unable to update the system footer background:", error);
    });
  }, [systemBackground]);

  const appTree = (
    <View style={{ flex: 1, backgroundColor: systemBackground }}>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      {Platform.OS === "android" && (
        <NavigationBar style={colorScheme === "dark" ? "dark" : "light"} />
      )}

      <RootContent fontsLoaded={fontsLoaded} fontError={fontError} />
    </View>
  );

  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      {posthogProjectToken ? (
        <PostHogProvider
          projectToken={posthogProjectToken}
          options={{
            host: posthogHost || "https://us.i.posthog.com",
            captureAppLifecycleEvents: true,
            persistence: Platform.OS === "web" ? "memory" : "file",
          }}
          autocapture={{ captureScreens: false, captureTouches: false }}
          debug={__DEV__}
        >
          {appTree}
        </PostHogProvider>
      ) : (
        appTree
      )}
    </ClerkProvider>
  );
}

function RootContent({
  fontsLoaded,
  fontError,
}: {
  fontsLoaded: boolean;
  fontError: Error | null;
}) {
  const { isLoaded } = useAuth();
  const { isLoaded: isUserLoaded, user } = useUser();
  const posthog = usePostHog();
  const userId = user?.id;
  const [themeReady, setThemeReady] = useState(false);

  useEffect(() => {
    let active = true;
    getPreference("app-theme")
      .then((value) => {
        if (!active) return;
        applyTheme(value === "light" || value === "dark" ? value : "system");
      })
      .catch((error) => console.warn("Unable to restore appearance preference:", error))
      .finally(() => {
        if (active) setThemeReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isUserLoaded) return;

    if (userId) {
      posthog?.identify(userId);
    } else {
      posthog?.reset();
    }
  }, [isUserLoaded, posthog, userId]);

  const appReady = (fontsLoaded || !!fontError) && isLoaded && themeReady;

  useEffect(() => {
    if (appReady) {
      SplashScreen.hideAsync();
    }
  }, [appReady]);

  if (!appReady) return null;

  if (fontError) {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: 20 }}>
        <Text selectable>Font loading failed: {fontError.message}</Text>
      </View>
    );
  }

  return <RootNavigator />;
}

function RootNavigator() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="onboarding" />

      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={!!isSignedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="subscriptions/[id]" />
      </Stack.Protected>
    </Stack>
  );
}
