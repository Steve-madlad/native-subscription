import { colors } from "@/constants/theme";
import {
  applyTheme,
  getPreference,
  setPreference,
  type ThemeChoice,
} from "@/lib/app-preferences";
import { getDiceBearAvatarUrl } from "@/lib/avatar";
import { useAuth, useUser } from "@clerk/expo";
import Constants from "expo-constants";
import { LogOut, RefreshCw } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const themeOptions: { value: ThemeChoice; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const currencies = ["USD", "EUR", "ETB"] as const;

type LocalSettings = {
  renewalReminders: boolean;
  monthlySummary: boolean;
  currency: string;
};

const defaultSettings: LocalSettings = {
  renewalReminders: true,
  monthlySummary: false,
  currency: "USD",
};

type ClerkUser = NonNullable<ReturnType<typeof useUser>["user"]>;

export default function Settings() {
  const { signOut } = useAuth();
  const { isLoaded, user } = useUser();
  const colorScheme = useColorScheme();
  const foreground = colorScheme === "dark" ? "#f9fafb" : colors.primary;
  const [themeChoice, setThemeChoice] = useState<ThemeChoice>("light");
  const [settings, setSettings] = useState<LocalSettings>(defaultSettings);
  const [savingAvatar, setSavingAvatar] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([getPreference("app-theme"), getPreference("user-settings")])
      .then(([theme, savedSettings]) => {
        if (!mounted) return;
        if (theme === "light" || theme === "dark" || theme === "system") {
          setThemeChoice(theme);
        }
        if (savedSettings) {
          try {
            setSettings({ ...defaultSettings, ...JSON.parse(savedSettings) });
          } catch {
            setSettings(defaultSettings);
          }
        }
      })
      .catch((error) => console.warn("Unable to load settings:", error));
    return () => {
      mounted = false;
    };
  }, []);

  const avatarSeed = String(
    user?.unsafeMetadata?.dicebearSeed ?? user?.id ?? "recurrly-user",
  );

  const chooseTheme = async (choice: ThemeChoice) => {
    setThemeChoice(choice);
    applyTheme(choice);
    try {
      await setPreference("app-theme", choice);
    } catch (error) {
      console.warn("Unable to save theme preference:", error);
    }
  };

  const updateLocalSettings = (patch: Partial<LocalSettings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    void setPreference("user-settings", JSON.stringify(next)).catch((error) =>
      console.warn("Unable to save settings:", error),
    );
  };

  const generateAvatar = async () => {
    if (!user) return;
    setSavingAvatar(true);
    try {
      await user.updateMetadata({
        unsafeMetadata: { dicebearSeed: `${user.id}-${Date.now()}` },
      });
    } catch (error) {
      Alert.alert(
        "Avatar not updated",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setSavingAvatar(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      Alert.alert(
        "Could not sign out",
        error instanceof Error ? error.message : "Please try again.",
      );
    }
  };

  if (!isLoaded)
    return <SafeAreaView className="flex-1 bg-background" edges={["top"]} />;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 20, paddingBottom: 132 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-3xl font-sans-bold text-primary">Settings</Text>
        <Text className="mt-1 text-sm text-muted-foreground">
          Manage your account and app preferences.
        </Text>

        {user && (
          <View className="mt-6 rounded-3xl border border-border bg-card p-5">
            <View className="flex-row items-center">
              <Image
                source={{ uri: getDiceBearAvatarUrl(avatarSeed) }}
                className="h-[72px] w-[72px] rounded-full bg-muted"
              />
              <View className="ml-4 flex-1">
                <Text className="text-lg font-sans-bold text-primary">
                  {[user?.firstName, user?.lastName]
                    .filter(Boolean)
                    .join(" ") ||
                    user?.username ||
                    "Your profile"}
                </Text>
                <Text
                  className="mt-1 text-sm text-muted-foreground"
                  numberOfLines={1}
                >
                  {user?.primaryEmailAddress?.emailAddress ?? "Account details"}
                </Text>
                <Pressable
                  onPress={() => void generateAvatar()}
                  disabled={savingAvatar}
                  className="mt-2 flex-row items-center self-start gap-1.5"
                >
                  <RefreshCw size={14} color={foreground} />
                  <Text className="text-sm font-sans-semibold text-primary">
                    {savingAvatar ? "Updating…" : "Shuffle avatar"}
                  </Text>
                </Pressable>
              </View>
            </View>

            <ProfileEditor
              key={`${user.id}:${user.firstName ?? ""}:${user.lastName ?? ""}:${user.username ?? ""}`}
              user={user}
            />
          </View>
        )}

        <SettingsSection
          title="Appearance"
          subtitle="Choose how Recurrly looks on this device."
        >
          <View className="flex-row gap-2">
            {themeOptions.map((option) => {
              const selected = themeChoice === option.value;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => void chooseTheme(option.value)}
                  className={`flex-1 items-center rounded-xl border py-3 ${selected ? "border-accent bg-accent/15" : "border-border bg-background"}`}
                >
                  <Text
                    className={`text-sm font-sans-semibold ${selected ? "text-accent" : "text-primary"}`}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </SettingsSection>

        <SettingsSection
          title="Notifications"
          subtitle="Saved on this device; delivery scheduling can be added later."
        >
          <PreferenceSwitch
            title="Renewal reminders"
            description="Get a heads-up before a plan renews."
            value={settings.renewalReminders}
            onValueChange={(value) =>
              updateLocalSettings({ renewalReminders: value })
            }
          />
          <View className="my-4 h-px bg-border" />
          <PreferenceSwitch
            title="Monthly summary"
            description="A quick recap of recurring costs."
            value={settings.monthlySummary}
            onValueChange={(value) =>
              updateLocalSettings({ monthlySummary: value })
            }
          />
        </SettingsSection>

        <SettingsSection
          title="Currency"
          subtitle="Preferred currency setting. Conversion is not enabled yet."
        >
          <View className="flex-row gap-2">
            {currencies.map((currency) => {
              const selected = settings.currency === currency;
              return (
                <Pressable
                  key={currency}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => updateLocalSettings({ currency })}
                  className={`rounded-full border px-5 py-2.5 ${selected ? "border-accent bg-accent/15" : "border-border bg-background"}`}
                >
                  <Text
                    className={`text-sm font-sans-semibold ${selected ? "text-accent" : "text-primary"}`}
                  >
                    {currency}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </SettingsSection>

        <View className="mt-6 flex-row items-center rounded-2xl border border-border bg-card p-4">
          <Image
            source={require("../../../assets/images/logo2.png")}
            className="h-10 w-10 rounded-xl"
          />
          <View className="ml-3 flex-1">
            <Text className="text-sm font-sans-semibold text-primary">
              Recurrly
            </Text>
            <Text className="mt-0.5 text-xs text-muted-foreground">
              Version {Constants.expoConfig?.version ?? "1.0.0"} · Subscription
              tracker
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => void handleSignOut()}
          className="mt-6 min-h-14 flex-row items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-card"
        >
          <LogOut size={18} color="#dc2626" />
          <Text className="text-base font-sans-bold text-destructive">
            Log out
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function ProfileEditor({ user }: { user: ClerkUser }) {
  const colorScheme = useColorScheme();
  const [firstName, setFirstName] = useState(user.firstName ?? "");
  const [lastName, setLastName] = useState(user.lastName ?? "");
  const [username, setUsername] = useState(user.username ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success",
  );
  const canEditUsername = user.username !== null;

  const saveProfile = async () => {
    if (!firstName.trim()) {
      setMessageType("error");
      setMessage("Please enter your first name.");
      return;
    }
    if (canEditUsername && !username.trim()) {
      setMessageType("error");
      setMessage("Username cannot be empty.");
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      const updates: Parameters<typeof user.update>[0] = {
        firstName: firstName.trim(),
        lastName: lastName.trim() || undefined,
      };
      const nextUsername = username.trim();
      if (canEditUsername && nextUsername !== user.username) {
        updates.username = nextUsername;
      }

      await user.update({
        ...updates,
      });
      setMessageType("success");
      setMessage("Profile updated.");
    } catch (error) {
      setMessageType("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not update your profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="mt-6 gap-4">
      <View className="gap-2">
        <Text className="text-sm font-sans-semibold text-primary">
          First name
        </Text>
        <TextInput
          value={firstName}
          onChangeText={setFirstName}
          autoCapitalize="words"
          className="rounded-2xl border border-border bg-background px-4 py-3.5 text-base text-primary"
          placeholder="First name"
          placeholderTextColor={colorScheme === "dark" ? "#9ca3af" : "#77756d"}
        />
      </View>
      <View className="gap-2">
        <Text className="text-sm font-sans-semibold text-primary">
          Last name
        </Text>
        <TextInput
          value={lastName}
          onChangeText={setLastName}
          autoCapitalize="words"
          className="rounded-2xl border border-border bg-background px-4 py-3.5 text-base text-primary"
          placeholder="Last name"
          placeholderTextColor={colorScheme === "dark" ? "#9ca3af" : "#77756d"}
        />
      </View>
      {canEditUsername && (
        <View className="gap-2">
          <Text className="text-sm font-sans-semibold text-primary">
            Username
          </Text>
          <TextInput
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            className="rounded-2xl border border-border bg-background px-4 py-3.5 text-base text-primary"
            placeholder="Username"
            placeholderTextColor={
              colorScheme === "dark" ? "#9ca3af" : "#77756d"
            }
          />
        </View>
      )}
      {!!message && (
        <Text
          accessibilityRole={messageType === "error" ? "alert" : undefined}
          className={`text-sm ${messageType === "error" ? "text-red-500" : colorScheme === "dark" ? "text-green-400" : "text-green-600"}`}
        >
          {message}
        </Text>
      )}
      <Pressable
        onPress={() => void saveProfile()}
        disabled={saving}
        className="items-center rounded-2xl bg-accent py-4"
      >
        <Text className="text-base font-sans-bold text-white">
          {saving ? "Saving…" : "Save profile"}
        </Text>
      </Pressable>
    </View>
  );
}

function SettingsSection({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <View className="mt-6 rounded-3xl border border-border bg-card p-5">
      <Text className="text-lg font-sans-bold text-primary">{title}</Text>
      <Text className="mt-1 mb-4 text-sm text-muted-foreground">
        {subtitle}
      </Text>
      {children}
    </View>
  );
}

function PreferenceSwitch({
  title,
  description,
  value,
  onValueChange,
}: {
  title: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  const colorScheme = useColorScheme();
  return (
    <View className="flex-row items-center justify-between gap-4">
      <View className="flex-1">
        <Text className="text-sm font-sans-semibold text-primary">{title}</Text>
        <Text className="mt-1 text-xs leading-5 text-muted-foreground">
          {description}
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: "#a8a29e", true: colors.accent }}
        thumbColor={colorScheme === "dark" ? "#f9fafb" : "#ffffff"}
      />
    </View>
  );
}
