import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useSignUp } from "@clerk/expo";
import { useSignInWithGoogle } from "@clerk/expo/google";
import { usePostHog } from "posthog-react-native";
import AntDesign from "@expo/vector-icons/AntDesign";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "expo-router";
import { ArrowLeft, Eye, EyeOff } from "lucide-react-native";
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

const signUpSchema = z
  .object({
    username: z.string().min(2, "Username must be at least 2 characters"),
    emailAddress: z.email("Enter a valid email address"),
    password: z
      .string()
      .min(15, "Password must be at least 15 characters long"),
    confirmPassword: z
      .string()
      .min(15, "Password must be at least 15 characters long"),
    verificationCode: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SignupFormData = z.infer<typeof signUpSchema>;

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

export default function SignIn() {
  const colorScheme = useColorScheme();
  const secondaryIconColor = colorScheme === "dark" ? "#c3cad5" : "#6b7280";
  const otpTextColor = colorScheme === "dark" ? "#f9fafb" : "#081126";
  const auth = useContext(AuthContext);
  if (!auth) {
    throw new Error("AuthContext provider is missing");
  }

  const { isVerifying, setIsVerifying, setEmail, setVerificationType } = auth;
  const validationSchema = useMemo(
    () =>
      signUpSchema.superRefine((data, context) => {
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
  } = useForm<SignupFormData>({
    resolver: zodResolver(validationSchema),
    defaultValues: {
      username: "",
      emailAddress: "",
      password: "",
      confirmPassword: "",
      verificationCode: "",
    },
  });

  const { signUp } = useSignUp();
  const posthog = usePostHog();
  const { startGoogleAuthenticationFlow } = useSignInWithGoogle();
  const [verifyLoading, setVerifyLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [resendLoading, setResendLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const isAuthLoading = isSubmitting || verifyLoading || resendLoading || googleLoading;

  const handleBackToCredentials = useCallback(() => {
    if (isSubmitting || verifyLoading || resendLoading) return;

    void signUp.reset();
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
    signUp,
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

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      const { createdSessionId, setActive } =
        await startGoogleAuthenticationFlow();

      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        posthog?.capture("account_signed_up", { auth_method: "google" });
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

  const sendVerificationCode = async () => {
    setResendLoading(true);
    try {
      const { error } = await signUp.verifications.sendEmailCode();

      if (error) {
        console.error("Failed to send verification code:", error);
        Alert.alert("Sign-up failed", error.message);
        return false;
      }

      setResendSeconds(30);
      return true;
    } catch (error) {
      console.error(error);
      return false;
    } finally {
      setResendLoading(false);
    }
  };

  const handleSignUp = async (data: SignupFormData) => {
    try {
      console.log({ data });
      const { error } = await signUp.password({ ...data });
      if (error) {
        Alert.alert("Sign-up failed", error.message);
        return;
      }
      setEmail(data.emailAddress);
      setVerificationType("email");

      const sent = await sendVerificationCode();
      if (!sent) {
        return;
      }

      setIsVerifying(true);
    } catch (error) {
      console.log({ error });
    }
  };

  const handleVerify = async () => {
    setVerifyLoading(true);

    const code = getValues().verificationCode;
    if (!code || code.length !== 6) {
      setError("verificationCode", {
        type: "validate",
        message: "Enter the 6-digit verification code",
      });
      setVerifyLoading(false);
      return;
    }

    try {
      const { error } = await signUp.verifications.verifyEmailCode({
        code: code,
      });
      if (error) {
        setError("verificationCode", {
          type: "server",
          message: error.message,
        });

        return;
      }

      const { error: finalizeError } = await signUp.finalize();
      if (finalizeError) {
        Alert.alert("Verification failed", finalizeError.message);
      } else {
        posthog?.capture("account_signed_up", { auth_method: "email" });
      }
    } catch (error) {
      console.log({ error });
    } finally {
      setVerifyLoading(false);
    }
  };

  return (
    <View className="bg-background px-5">
      <ScrollView
        contentContainerStyle={{
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex gap-3">
          {isVerifying ? (
            <View className="mb-3">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back to sign-up form"
                disabled={isSubmitting || verifyLoading || resendLoading}
                onPress={handleBackToCredentials}
                className="mb-5 flex-row items-center gap-2 self-start"
              >
                <ArrowLeft size={20} color={secondaryIconColor} />
                <Text className="font-sans-semibold text-primary">Back to sign-up</Text>
              </Pressable>
              <Text
                className={`text-lg mb-4 font-semibold font-sans-semibold ${errors.verificationCode ? "text-red-500" : "text-primary"}`}
              >
                Verification Code
              </Text>

              <Controller
                control={control}
                name="verificationCode"
                render={({ field: { onChange, onBlur, value } }) => (
                  <OtpInput
                    numberOfDigits={6}
                    onBlur={onBlur}
                    onTextChange={(text) => {
                      onChange(text);
                      clearErrors("verificationCode");
                    }}
                    focusColor={errors.verificationCode ? "#ef4444" : "#ea7a53"}
                    disabled={verifyLoading}
                    blurOnFilled={true}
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
                          : colorScheme === "dark" ? "#4b5563" : "#d1d5db",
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
                      inputsContainerStyle: {
                        gap: "2 !important",
                      },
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
                    : "Didn’t receive a code? Send again"}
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
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View className="gap-2">
                    <Text
                      className={`text-sm font-semibold font-sans-semibold ${errors.username ? "text-red-500" : "text-primary"}`}
                    >
                      Username
                    </Text>
                    <TextInput
                      placeholder="Username"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      autoCapitalize="none"
                      placeholderTextColor={colorScheme === "dark" ? "#9ca3af" : "#77756d"}
                      className={`py-3 border font-sans rounded-lg pl-4 text-primary placeholder:pl-4 ${errors.username ? "border-red-500" : "border-border"}`}
                    />
                  </View>
                )}
              />
              <FormError message={errors.username?.message} />

              <Controller
                control={control}
                name="emailAddress"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View className="gap-2">
                    <Text
                      className={`text-sm font-semibold font-sans-semibold ${errors.emailAddress ? "text-red-500" : "text-primary"}`}
                    >
                      Email
                    </Text>
                    <TextInput
                      placeholder="email@example.com"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      autoCapitalize="none"
                      placeholderTextColor={colorScheme === "dark" ? "#9ca3af" : "#77756d"}
                      className={`py-3 border font-sans rounded-lg pl-4 text-primary placeholder:pl-4 ${errors.emailAddress ? "border-red-500" : "border-border"}`}
                    />
                  </View>
                )}
              />
              <FormError message={errors.emailAddress?.message} />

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
                        placeholder="Choose a strong password"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        autoCapitalize="none"
                        autoCorrect={false}
                        secureTextEntry={!showPassword}
                        placeholderTextColor={colorScheme === "dark" ? "#9ca3af" : "#77756d"}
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
                  </View>
                )}
              />
              <Text className="text-muted-foreground text-sm -translate-y-2">
                Minimum 15 characters required
              </Text>
              <FormError
                message={errors.password?.message}
                className="-translate-y-3"
              />

              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View className="gap-2 -translate-y-3">
                    <Text
                      className={`text-sm font-semibold font-sans-semibold ${errors.confirmPassword ? "text-red-500" : "text-primary"}`}
                    >
                      Confirm Password
                    </Text>
                    <View className="relative">
                      <TextInput
                        placeholder="Confirm password"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        autoCapitalize="none"
                        autoCorrect={false}
                        secureTextEntry={!showConfirmPassword}
                        placeholderTextColor={colorScheme === "dark" ? "#9ca3af" : "#77756d"}
                        className={`py-3 border font-sans rounded-lg pl-4 pr-12 text-primary placeholder:pl-4 ${errors.confirmPassword ? "border-red-500" : "border-border"}`}
                      />
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        onPress={() =>
                          setShowConfirmPassword((visible) => !visible)
                        }
                        className="absolute right-3 top-0 bottom-0 justify-center"
                        hitSlop={8}
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={20} color={secondaryIconColor} />
                        ) : (
                          <Eye size={20} color={secondaryIconColor} />
                        )}
                      </Pressable>
                    </View>
                  </View>
                )}
              />
              <FormError
                message={errors.confirmPassword?.message}
                className="-translate-y-3"
              />
            </>
          )}

          <Pressable
            disabled={isSubmitting || verifyLoading}
            className="flex-center rounded-xl mt-5 py-4 flex gap-3 bg-accent hover:bg-accent/70 active:bg-accent/70"
            onPress={
              isVerifying
                ? () => void handleSubmit(() => handleVerify())()
                : () => void handleSubmit(handleSignUp)()
            }
          >
            <Text className="text-center font-semibold font-sans-semibold text-md text-white">
              {isVerifying ? "Verify" : "Create Account"}
            </Text>
            {((isSubmitting && Object.keys(errors).length === 0) ||
              verifyLoading) && <LoadingSpinner size={20} color="#fff" />}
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
            className={`flex-row bg-card items-center justify-center gap-3 rounded-xl border border-border px-5 py-3 active:bg-border/70 ${googleLoading ? "opacity-50" : ""}`}
            onPress={handleGoogleSignIn}
          >
            <AntDesign name="google" size={24} color="#4285f4" />
            <Text className="font-semibold text-primary">
              Continue with Google
            </Text>
            {googleLoading && <LoadingSpinner size={20} color={colorScheme === "dark" ? "white" : "black"} />}
          </Pressable>
        </View>

      <Text className="text-center mt-3 text-primary">
          Already have an account?{" "}
          <Link href="/sign-in" asChild>
            <Pressable
              disabled={isAuthLoading}
              accessibilityState={{ disabled: isAuthLoading }}
              className={`relative translate-y-1 ${isAuthLoading ? "opacity-50" : ""}`}
            >
              <Text className="text-accent font-sans-bold">Sign In</Text>
              <View className="absolute bottom-0 left-0 w-full h-0.5 bg-accent rounded-full" />
            </Pressable>
          </Link>
        </Text>
      </ScrollView>
    </View>
  );
}
