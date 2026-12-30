import { applyTheme, getPreference } from "@/lib/app-preferences";
import { ClerkProvider, useAuth, useUser } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { useFonts } from "expo-font";
import { NavigationBar } from "expo-navigation-bar";
import { SplashScreen, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { PostHogProvider, usePostHog } from "posthog-react-native";
import { useEffect, useState } from "react";
import { Platform, Text, View, useColorScheme } from "react-native";

import "@/global.css";

void SplashScreen.preventAutoHideAsync().catch((error) => {
  console.error("[Startup] Unable to hold the native splash screen:", error);
});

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
  const error = new Error("Add your Clerk Publishable Key to the .env file");
  console.error("[Startup] Missing Clerk publishable key:", error);
  throw error;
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
  const [startupTimedOut, setStartupTimedOut] = useState(false);
  const appReady = (fontsLoaded || !!fontError) && isLoaded && themeReady;

  useEffect(() => {
    if (appReady) return;
    const timeout = setTimeout(() => {
      setStartupTimedOut(true);
      console.error("[Startup] App is still loading after 15 seconds.", {
        fontsLoaded,
        fontError: fontError?.message ?? null,
        clerkLoaded: isLoaded,
        themeReady,
      });
    }, 15000);
    return () => clearTimeout(timeout);
  }, [appReady, fontError, fontsLoaded, isLoaded, themeReady]);

  useEffect(() => {
    let active = true;
    getPreference("app-theme")
      .then((value) => {
        if (!active) return;
        const choice =
          value === "light" || value === "dark" || value === "system"
            ? value
            : "light";

        applyTheme(choice);
      })
      .catch((error) =>
        console.error(
          "[Startup] Unable to restore appearance preference:",
          error,
        ),
      )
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

  useEffect(() => {
    if (appReady || startupTimedOut) {
      void SplashScreen.hideAsync().catch((error) => {
        console.error(
          "[Startup] Unable to hide the native splash screen:",
          error,
        );
      });
    }
  }, [appReady, startupTimedOut]);

  if (!appReady && !startupTimedOut) return null;

  if (!appReady) {
    const message = `Startup timed out. Fonts: ${fontsLoaded ? "ready" : "loading"}; Clerk: ${isLoaded ? "ready" : "loading"}; preferences: ${themeReady ? "ready" : "loading"}.`;
    return (
      <View style={{ flex: 1, justifyContent: "center", gap: 12, padding: 24 }}>
        <Text style={{ fontSize: 20, fontWeight: "700" }}>
          App is still loading
        </Text>
        <Text selectable>{message}</Text>
        {fontError ? (
          <Text selectable>Font error: {fontError.message}</Text>
        ) : null}
      </View>
    );
  }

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
