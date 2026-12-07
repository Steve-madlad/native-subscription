import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useSignUp } from "@clerk/expo";
import { useSignInWithGoogle } from "@clerk/expo/google";
import AntDesign from "@expo/vector-icons/AntDesign";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { OtpInput } from "react-native-otp-entry";
import { z } from "zod";

const signUpSchema = z.object({
  emailAddress: z.email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  verificationCode: z.string().min(6, "Enter a valid email address").optional(),
});

type SignupFormData = z.infer<typeof signUpSchema>;

export default function SignIn() {
  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors, isLoading },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      emailAddress: "",
      password: "",
      verificationCode: "",
    },
  });

  const { signUp } = useSignUp();
  const { startGoogleAuthenticationFlow } = useSignInWithGoogle();
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [verifyLoading, setVerifyLoading] = useState<boolean>(false);

  const handleGoogleSignIn = async () => {
    try {
      const { createdSessionId, setActive } =
        await startGoogleAuthenticationFlow();

      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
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
    }
  };

  const handleSignUp = async (data: SignupFormData) => {
    const { error } = await signUp.password({ ...data });
    if (error) {
      return;
    }

    const { error: sendError } = await signUp.verifications.sendEmailCode();
    if (sendError) {
      return;
    }

    setIsVerifying(true);
  };

  const handleVerify = async () => {
    const code = getValues().verificationCode;
    if (!code) return;

    const { error } = await signUp.verifications.verifyEmailCode({
      code: code,
    });
    if (error) {
      // Handle the error in your app.
      return;
    }

    const { error: finalizeError } = await signUp.finalize();
    if (finalizeError) {
      // Handle the error in your app.
    }
  };

  return (
    <View className="bg-background size-full px-5 py-2 pt-30">
      <View className="flex-center gap-3">
        <View className="bg-accent p-3 px-5 rounded-xl ">
          <Text className="text-white text-xl font-semibold">R</Text>
        </View>
        <View>
          <Text className="font-extrabold font-sans-extrabold text-2xl">
            Recurrly
          </Text>
          <Text className="text-gray-400 -translate-y-1 text-sm font-bold font-sans-bold">
            Subscriptions
          </Text>
        </View>
      </View>

      <View className="mt-8 mb-15 col-full-center">
        <Text className="text-2xl font-bold font-sans-bold">
          {isVerifying ? "Verify your email" : "Create your account"}
        </Text>
        <Text className="text-center text-gray-400 font-medium font-sans-medium">
          {isVerifying
            ? "Enter the verification code sent to m@example.com"
            : "Start tracking your subscriptons and never miss a payment"}
        </Text>
      </View>

      <View className="flex gap-5">
        {isVerifying ? (
          <Controller
            control={control}
            name="emailAddress"
            render={({ field: { onChange, onBlur, value } }) => (
              <OtpInput
                numberOfDigits={6}
                onBlur={onBlur}
                onTextChange={(text) => onChange(text)}
                focusColor="#ea7a53"
                disabled={verifyLoading}
                blurOnFilled={true}
                textProps={{
                  accessibilityRole: "text",
                  accessibilityLabel: "OTP digit",
                  allowFontScaling: false,
                }}
                onFilled={handleVerify}
                theme={{
                  inputsContainerStyle: { gap: "2 !important" },
                }}
              />
            )}
          />
        ) : (
          <>
            <Controller
              control={control}
              name="emailAddress"
              render={({ field: { onChange, onBlur, value } }) => (
                <View className="gap-2">
                  <Text className="text-sm font-semibold font-sans-semibold">
                    Email
                  </Text>
                  <TextInput
                    placeholder="email@example.com"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoCapitalize="none"
                    className="py-3 border border-border font-sans rounded-lg pl-4 placeholder:pl-4"
                  />
                </View>
              )}
            />

            {errors.emailAddress && <Text>{errors.emailAddress.message}</Text>}

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <View className="gap-2">
                  <Text className="text-sm font-semibold font-sans-semibold">
                    Password
                  </Text>
                  <TextInput
                    placeholder="Choose a strong password"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoCapitalize="none"
                    className="py-3 border border-border font-sans rounded-lg pl-4 placeholder:pl-4"
                  />
                </View>
              )}
            />
            <Text className="text-gray-400 -translate-y-3">
              Minimum 8 characters required
            </Text>

            {errors.password && <Text>{errors.password.message}</Text>}
          </>
        )}

        <Pressable
          disabled={isLoading}
          className="bg-accent flex-center hover:bg-accent/70 active:bg-accent/70 rounded-xl py-4 flex gap-3"
          onPress={() =>
            isVerifying ? handleVerify() : handleSubmit(handleSignUp)
          }
        >
          <Text className="text-center text-white font-semibold font-sans-semibold text-md">
            {isVerifying ? "Verify" : "Create Account"}
          </Text>

          {isLoading && <LoadingSpinner size={20} color="#fff" />}
        </Pressable>
      </View>

      <View className="gap-4">
        <View className="align-center mt-4.5 gap-4">
          <View className="h-px flex-1 bg-gray-300" />
          <Text className="text-gray-500 text-lg -translate-y-0.5">or</Text>
          <View className="h-px flex-1 bg-gray-300" />
        </View>

        <Pressable
          className="flex-row bg-[#333] items-center justify-center gap-3 rounded-xl border border-gray-300  px-5 py-3 active:bg-accent"
          onPress={handleGoogleSignIn}
        >
          <AntDesign name="google" size={24} color="white" />

          <Text className="font-semibold text-white">Continue with Google</Text>
        </Pressable>
      </View>

      <Text className="mt-8 text-center">
        Already have an account?{"  "}
        <Link href="/sign-up/sign-up" asChild>
          <View className="relative translate-y-1">
            <Text className="text-accent font-sans-bold">Sign in</Text>
            <View className="absolute bottom-0 left-0 w-full h-0.5 bg-accent rounded-full" />
          </View>
        </Link>
      </Text>
    </View>
  );
}
