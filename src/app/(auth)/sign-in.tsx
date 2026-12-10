import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useSignIn } from "@clerk/expo";
import { useSignInWithGoogle } from "@clerk/expo/google";
import { usePostHog } from "posthog-react-native";
import AntDesign from "@expo/vector-icons/AntDesign";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "expo-router";
import { Eye, EyeOff } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, Pressable, Text, TextInput, View, useColorScheme } from "react-native";
import { z } from "zod";

const signInSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your email or username"),
  password: z.string().min(1, "Enter your password"),
});

type SignInFormData = z.infer<typeof signInSchema>;

export default function SignIn() {
  const colorScheme = useColorScheme();
  const secondaryIconColor = colorScheme === "dark" ? "#c3cad5" : "#6b7280";
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      identifier: "",
      password: "",
    },
  });

  const { signIn } = useSignIn();
  const posthog = usePostHog();
  const { startGoogleAuthenticationFlow } = useSignInWithGoogle();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handlePasswordSignIn = async ({
    identifier,
    password,
  }: SignInFormData) => {
    const { error } = await signIn.password({ identifier, password });

    if (error) {
      Alert.alert("Sign-in failed", error.message);
      return;
    }

    if (signIn.status === "complete") {
      const { error: finalizeError } = await signIn.finalize();
      if (finalizeError) {
        Alert.alert("Sign-in failed", finalizeError.message);
      } else {
        posthog?.capture("account_signed_in", { auth_method: "password" });
      }
      return;
    }

    Alert.alert(
      "Additional verification required",
      "This account requires another verification step. Contact support to sign in.",
    );
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      const { createdSessionId, setActive } =
        await startGoogleAuthenticationFlow();

      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        posthog?.capture("account_signed_in", { auth_method: "google" });
      }
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error.code === "SIGN_IN_CANCELLED" || error.code === "-5")
      ) {
        return;
      }

      Alert.alert(
        "Google sign-in failed",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <View className="bg-background px-5">
      <View className="gap-5">
        <Controller
          control={control}
          name="identifier"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="gap-2">
              <Text className={`text-sm font-semibold font-sans-semibold ${errors.identifier ? "text-red-500" : "text-primary"}`}>
                Email or username
              </Text>
              <TextInput
                placeholder="Email or username"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                autoComplete="username"
                textContentType="username"
                placeholderTextColor={colorScheme === "dark" ? "#9ca3af" : "#77756d"}
                className={`py-3 border font-sans rounded-lg pl-4 text-primary placeholder:pl-4 ${errors.identifier ? "border-red-500" : "border-border"}`}
              />
              <FormError message={errors?.identifier?.message} />
            </View>
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="gap-2">
              <Text className={`text-sm font-semibold font-sans-semibold ${errors.password ? "text-red-500" : "text-primary"}`}>
                Password
              </Text>
              <View className="relative">
                <TextInput
                  placeholder="Enter your password"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="none"
                  autoCorrect={false}
                  secureTextEntry={!showPassword}
                  autoComplete="current-password"
                  textContentType="password"
                  placeholderTextColor={colorScheme === "dark" ? "#9ca3af" : "#77756d"}
                  className={`py-3 border font-sans rounded-lg pl-4 pr-12 text-primary placeholder:pl-4 ${errors.password ? "border-red-500" : "border-border"}`}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                  onPress={() => setShowPassword((visible) => !visible)}
                  className="absolute right-3 top-0 bottom-0 justify-center"
                  hitSlop={8}
                >
                  {showPassword ? (
                    <EyeOff size={20} color={secondaryIconColor} />
                  ) : (
                    <Eye size={20} color={secondaryIconColor} />
                  )}
                </Pressable>
              </View>
              <FormError message={errors?.password?.message} />
            </View>
          )}
        />

        <Pressable
          disabled={isSubmitting}
          className="flex-center rounded-xl py-4 flex gap-3 mt-5 bg-accent hover:bg-accent/70 active:bg-accent/70"
          onPress={() => void handleSubmit(handlePasswordSignIn)()}
        >
          <Text className="text-center font-semibold font-sans-semibold text-md text-accent-foreground">
            Sign In
          </Text>
          {isSubmitting && <LoadingSpinner size={20} color="#fff" />}
        </Pressable>
      </View>

      <View className="gap-4">
        <View className="align-center mt-4.5 gap-4">
          <View className="h-px flex-1 bg-border" />
          <Text className="text-muted-foreground text-lg -translate-y-0.5">or</Text>
          <View className="h-px flex-1 bg-border" />
        </View>

        <Pressable
          disabled={googleLoading}
          className="flex-row bg-card items-center justify-center gap-3 rounded-xl border border-border px-5 py-3 active:bg-accent"
          onPress={handleGoogleSignIn}
        >
          <AntDesign name="google" size={24} color="#4285f4" />
          <Text className="font-semibold text-primary">Continue with Google</Text>
          {googleLoading && <LoadingSpinner size={20} color="#fff" />}
        </Pressable>
      </View>

      <Text className="text-center mt-3 text-primary">
        Don&apos;t have an account?{" "}
        <Link href="/(auth)/sign-up" asChild>
          <View className="relative translate-y-1">
            <Text className="text-accent font-sans-bold">Sign Up</Text>
            <View className="absolute bottom-0 left-0 w-full h-0.5 bg-accent rounded-full" />
          </View>
        </Link>
      </Text>
    </View>
  );
}

function FormError({
  message,
  className,
}: {
  message?: string;
  className?: string;
}) {
  if (!message) return null;

  return (
    <Text className={`text-red-500 text-sm ${className ?? ""}`}>{message}</Text>
  );
}
