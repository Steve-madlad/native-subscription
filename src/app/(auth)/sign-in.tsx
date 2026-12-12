import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useSignIn } from "@clerk/expo";
import { useSignInWithGoogle } from "@clerk/expo/google";
import AntDesign from "@expo/vector-icons/AntDesign";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "expo-router";
import { ArrowLeft, Eye, EyeOff } from "lucide-react-native";
import { usePostHog } from "posthog-react-native";
import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  BackHandler,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import { OtpInput } from "react-native-otp-entry";
import { z } from "zod";
import { AuthContext } from "./_layout";

const signInSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your email or username"),
  password: z.string().min(1, "Enter your password"),
  verificationCode: z.string().optional(),
});

type SignInFormData = z.infer<typeof signInSchema>;

export default function SignIn() {
  const colorScheme = useColorScheme();
  const secondaryIconColor = colorScheme === "dark" ? "#c3cad5" : "#6b7280";
  const otpTextColor = colorScheme === "dark" ? "#f9fafb" : "#081126";
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("AuthContext provider is missing");
  const { isVerifying, setIsVerifying, setEmail, setVerificationType } = auth;
  const validationSchema = useMemo(
    () =>
      signInSchema.superRefine((data, context) => {
        if (isVerifying && data.verificationCode?.length !== 6) {
          context.addIssue({
            code: "custom",
            path: ["verificationCode"],
            message: data.verificationCode
              ? "Enter the 6-digit verification code"
              : "Verification code is required",
          });
        }
      }),
    [isVerifying],
  );
  const {
    control,
    handleSubmit,
    getValues,
    setError,
    clearErrors,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormData>({
    resolver: zodResolver(validationSchema),
    defaultValues: {
      identifier: "",
      password: "",
      verificationCode: "",
    },
  });

  const { signIn } = useSignIn();
  const posthog = usePostHog();
  const { startGoogleAuthenticationFlow } = useSignInWithGoogle();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [resendLoading, setResendLoading] = useState(false);
  const isAuthLoading = isSubmitting || verifyLoading || resendLoading || googleLoading;

  const handleBackToCredentials = useCallback(() => {
    if (isSubmitting || verifyLoading || resendLoading) return;

    void signIn.reset();
    setIsVerifying(false);
    setVerificationType("email");
    setEmail("");
    resetField("verificationCode");
    clearErrors("verificationCode");
    setResendSeconds(0);
  }, [
    clearErrors,
    isSubmitting,
    resendLoading,
    resetField,
    setEmail,
    setIsVerifying,
    setVerificationType,
    signIn,
    verifyLoading,
  ]);

  useEffect(() => {
    if (!isVerifying) return;

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        handleBackToCredentials();
        return true;
      },
    );

    return () => subscription.remove();
  }, [handleBackToCredentials, isVerifying]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setTimeout(
      () => setResendSeconds((seconds) => seconds - 1),
      1000,
    );
    return () => clearTimeout(timer);
  }, [resendSeconds]);

  const sendVerificationCode = async () => {
    setResendLoading(true);
    try {
      const { error } = await signIn.mfa.sendEmailCode();
      if (error) {
        Alert.alert("Verification code failed", error.message);
        return false;
      }
      setResendSeconds(30);
      return true;
    } catch (error) {
      Alert.alert(
        "Verification code failed",
        error instanceof Error ? error.message : "Please try again.",
      );
      return false;
    } finally {
      setResendLoading(false);
    }
  };

  const handlePasswordSignIn = async ({
    identifier,
    password,
  }: SignInFormData) => {
    const result = await signIn.password({ identifier, password });

    if (result.error) {
      Alert.alert("Sign-in failed", result.error.message);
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

    if (signIn.status === "needs_client_trust") {
      const supportsEmailCode = signIn.supportedSecondFactors?.some(
        (factor) => factor.strategy === "email_code",
      );
      if (!supportsEmailCode) {
        const methods = signIn.supportedSecondFactors
          ?.map((factor) => factor.strategy)
          .join(", ");
        Alert.alert(
          "Additional verification required",
          methods
            ? `Clerk requires another verification method (${methods}), which this screen does not support yet.`
            : "Clerk requires another verification step, but did not provide an email code option. Contact support.",
        );
        return;
      }

      setEmail(identifier);
      setVerificationType("device");
      if (await sendVerificationCode()) setIsVerifying(true);
      return;
    }

    if (signIn.status === "needs_second_factor") {
      Alert.alert(
        "Additional verification required",
        "This account requires a second factor. This screen currently supports email code verification for new devices.",
      );
      return;
    }

    Alert.alert(
      "Additional verification required",
      `Clerk returned ${signIn.status}. Please try again or contact support.`,
    );
  };

  const handleVerify = async () => {
    const code = getValues("verificationCode");
    if (!code || code.length !== 6) {
      setError("verificationCode", {
        type: "validate",
        message: "Enter the 6-digit verification code",
      });
      return;
    }

    setVerifyLoading(true);
    try {
      const { error } = await signIn.mfa.verifyEmailCode({ code });
      if (error) {
        setError("verificationCode", {
          type: "server",
          message: error.message,
        });
        return;
      }
      if (signIn.status !== "complete") {
        Alert.alert(
          "Verification incomplete",
          `Clerk returned ${signIn.status} after code verification.`,
        );
        return;
      }

      const { error: finalizeError } = await signIn.finalize();
      if (finalizeError) {
        Alert.alert("Sign-in failed", finalizeError.message);
      } else {
        setIsVerifying(false);
        posthog?.capture("account_signed_in", { auth_method: "password" });
      }
    } catch (error) {
      Alert.alert(
        "Verification failed",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setVerifyLoading(false);
    }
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
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <View className="gap-5">
          {isVerifying ? (
            <View className="mb-3">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back to sign in form"
                disabled={isSubmitting || verifyLoading || resendLoading}
                onPress={handleBackToCredentials}
                className="mb-5 flex-row items-center gap-2 self-start"
              >
                <ArrowLeft size={20} color={secondaryIconColor} />
                <Text className="font-sans-semibold text-primary">Back to sign in</Text>
              </Pressable>
              <Text
                className={`text-lg mb-4 font-semibold font-sans-semibold ${errors.verificationCode ? "text-red-500" : "text-primary"}`}
              >
                Verification Code
              </Text>
              <Controller
                control={control}
                name="verificationCode"
                render={({ field: { onChange, onBlur } }) => (
                  <OtpInput
                    numberOfDigits={6}
                    onBlur={onBlur}
                    onTextChange={(text) => {
                      onChange(text);
                      clearErrors("verificationCode");
                    }}
                    focusColor={errors.verificationCode ? "#ef4444" : "#ea7a53"}
                    disabled={verifyLoading}
                    blurOnFilled
                    textProps={{
                      accessibilityRole: "text",
                      accessibilityLabel: "OTP digit",
                      allowFontScaling: false,
                    }}
                    onFilled={handleVerify}
                    theme={{
                      pinCodeTextStyle: { color: otpTextColor },
                      pinCodeContainerStyle: {
                        borderColor: errors.verificationCode
                          ? "#ef4444"
                          : colorScheme === "dark"
                            ? "#4b5563"
                            : "#d1d5db",
                      },
                      focusedPinCodeContainerStyle: {
                        borderColor: errors.verificationCode
                          ? "#ef4444"
                          : "#ea7a53",
                      },
                      filledPinCodeContainerStyle: {
                        borderColor: errors.verificationCode
                          ? "#ef4444"
                          : "#16a34a",
                      },
                      inputsContainerStyle: { gap: "2 !important" },
                    }}
                  />
                )}
              />
              <FormError
                message={errors.verificationCode?.message}
                className="mt-2"
              />
              <Pressable
                className={`relative self-start mt-3 ${resendSeconds > 0 || resendLoading || verifyLoading || isSubmitting ? "opacity-50" : ""}`}
                disabled={resendSeconds > 0 || resendLoading || verifyLoading || isSubmitting}
                onPress={() => void sendVerificationCode()}
              >
                <Text
                  className={`text-base font-semibold font-sans-semibold ${resendSeconds > 0 || resendLoading ? "text-muted-foreground" : "text-primary"}`}
                >
                  {resendLoading
                    ? "Sending code..."
                    : "Didn't receive a code? Send again"}
                  {resendSeconds > 0
                    ? ` (${String(Math.floor(resendSeconds / 60)).padStart(2, "0")}:${String(resendSeconds % 60).padStart(2, "0")})`
                    : ""}
                </Text>
                <View
                  className={`absolute bottom-0 right-0 left-0 h-0.5 rounded-full ${resendSeconds > 0 || resendLoading ? "bg-muted-foreground" : "bg-primary"}`}
                />
              </Pressable>
            </View>
          ) : (
            <>
              <Controller
                control={control}
                name="identifier"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View className="gap-2">
                    <Text
                      className={`text-sm font-semibold font-sans-semibold ${errors.identifier ? "text-red-500" : "text-primary"}`}
                    >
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
                      placeholderTextColor={
                        colorScheme === "dark" ? "#9ca3af" : "#77756d"
                      }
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
                    <Text
                      className={`text-sm font-semibold font-sans-semibold ${errors.password ? "text-red-500" : "text-primary"}`}
                    >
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
                        placeholderTextColor={
                          colorScheme === "dark" ? "#9ca3af" : "#77756d"
                        }
                        className={`py-3 border font-sans rounded-lg pl-4 pr-12 text-primary placeholder:pl-4 ${errors.password ? "border-red-500" : "border-border"}`}
                      />
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={
                          showPassword ? "Hide password" : "Show password"
                        }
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
            </>
          )}

          <Pressable
            disabled={isSubmitting || verifyLoading}
            className="flex-center rounded-xl py-4 flex gap-3 mt-5 bg-accent hover:bg-accent/70 active:bg-accent/70"
            onPress={
              isVerifying
                ? () => void handleSubmit(handleVerify)()
                : () => void handleSubmit(handlePasswordSignIn)()
            }
          >
            <Text className="text-center -translate-y-px font-semibold font-sans-semibold text-md text-white">
              {isVerifying ? "Verify" : "Sign In"}
            </Text>
            {(isSubmitting || verifyLoading) && (
              <LoadingSpinner size={20} color="#fff" />
            )}
          </Pressable>
        </View>

        {!isVerifying && (
          <View className="gap-4">
            <View className="align-center mt-4.5 gap-4">
              <View className="h-px flex-1 bg-border" />
              <Text className="text-muted-foreground text-lg -translate-y-0.5">
                or
              </Text>
              <View className="h-px flex-1 bg-border" />
            </View>

            <Pressable
              disabled={googleLoading}
              className="flex-row items-center justify-center gap-3 rounded-xl border border-border px-5 py-3 bg-border active:bg-border/70 group"
              onPress={handleGoogleSignIn}
            >
              <AntDesign name="google" size={24} color="#4285f4" />
              <Text className="font-semibold text-primary">Continue with Google</Text>
              {googleLoading && (
                <LoadingSpinner size={20} color={colorScheme === "dark" ? "white" : "black"} />
              )}
            </Pressable>
          </View>
        )}

        {!isVerifying && (
          <Text className="text-center mt-3 text-primary">
            Don&apos;t have an account?{" "}
            <Link href="/(auth)/sign-up" asChild>
              <Pressable
                disabled={isAuthLoading}
                accessibilityState={{ disabled: isAuthLoading }}
                className={`relative translate-y-1 ${isAuthLoading ? "opacity-50" : ""}`}
              >
                <Text className="text-accent font-sans-bold">Sign Up</Text>
                <View className="absolute bottom-0 left-0 w-full h-0.5 bg-accent rounded-full" />
              </Pressable>
            </Link>
          </Text>
        )}
      </ScrollView>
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
