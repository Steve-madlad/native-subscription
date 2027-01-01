import { Stack, usePathname } from "expo-router";
import { createContext, Dispatch, SetStateAction, useState } from "react";
import { Image, Text, useColorScheme, View } from "react-native";

type AuthContextType = {
  isVerifying: boolean;
  setIsVerifying: Dispatch<SetStateAction<boolean>>;
  setEmail: Dispatch<SetStateAction<string>>;
  verificationType: "email" | "device";
  setVerificationType: Dispatch<SetStateAction<"email" | "device">>;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export default function AuthLayout() {
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [email, setEmail] = useState<string>("");
  const [verificationType, setVerificationType] = useState<"email" | "device">(
    "email",
  );
  const pathname = usePathname();
  const colorScheme = useColorScheme();

  return (
    <AuthContext.Provider
      value={{
        isVerifying,
        setIsVerifying,
        setEmail,
        verificationType,
        setVerificationType,
      }}
    >
      <View className="bg-background h-full py-2 pt-30">
        <View className="col-full-center gap-3">
          <View className="flex-center gap-3">
            <Image
              source={require("../../../assets/images/logo2.png")}
              className="h-14 w-14 rounded-2xl"
            />
            <View>
              <Text className="font-extrabold font-sans-extrabold text-2xl text-primary">
                Recurly
              </Text>
              <Text className="text-muted-foreground -translate-y-1 text-sm font-bold font-sans-bold">
                Subscriptions
              </Text>
            </View>
          </View>

          <View className="mt-8 mb-15 col-full-center">
            <Text className="text-2xl font-bold font-sans-bold text-primary">
              {isVerifying
                ? verificationType === "device"
                  ? "Verify this device"
                  : "Verify your email"
                : pathname === "/sign-in"
                  ? "Sign into your account"
                  : "Create your account"}
            </Text>
            <Text className="text-center px-5 text-muted-foreground font-medium font-sans-medium">
              {isVerifying
                ? verificationType === "device"
                  ? "For your security, enter the verification code sent to your email. This extra step helps verify this device."
                  : `Enter the verification code sent to ${email}`
                : pathname === "/sign-in"
                  ? "Welcome back! Sign in to manage your subscriptions."
                  : "Start tracking your subscriptions and never miss a payment"}
            </Text>
          </View>
        </View>

        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: colorScheme === "dark" ? "#111827" : "#fff9e3",
            },
          }}
        />
      </View>
    </AuthContext.Provider>
  );
}
