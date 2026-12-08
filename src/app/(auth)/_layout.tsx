import { Stack, usePathname } from "expo-router";
import { createContext, Dispatch, SetStateAction, useState } from "react";
import { Text, View } from "react-native";

type AuthContextType = {
  isVerifying: boolean;
  setIsVerifying: Dispatch<SetStateAction<boolean>>;
  setEmail: Dispatch<SetStateAction<string>>;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export default function AuthLayout() {
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [email, setEmail] = useState<string>("");
  const pathname = usePathname();

  return (
    <AuthContext.Provider value={{ isVerifying, setIsVerifying, setEmail }}>
      <View className="bg-background h-full py-2 pt-30">
        <View className="col-full-center gap-3">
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
              {isVerifying
                ? "Verify your email"
                : pathname === "/sign-in"
                  ? "Sign into your account"
                  : "Create your account"}
            </Text>
            <Text className="text-center px-5 text-gray-400 font-medium font-sans-medium">
              {isVerifying
                ? `Enter the verification code sent to ${email}`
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
              backgroundColor: "#fff9e3",
            },
          }}
        />
      </View>
    </AuthContext.Provider>
  );
}
