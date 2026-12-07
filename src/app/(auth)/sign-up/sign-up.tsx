import { useSignUp } from "@clerk/expo";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, Text, TextInput, View } from "react-native";
import { z } from "zod";

const signUpSchema = z.object({
  emailAddress: z.email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
});

type SignupFormData = z.infer<typeof signUpSchema>;

export default function SignUp() {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      emailAddress: "",
      password: "",
    },
  });

  const { signUp } = useSignUp();
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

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

  return (
    <View>
      <View>
        <View className="bg-accent rounded-md font-semibold">R</View>
        <View>
          <Text className="font-bold text-xl">Recurrly</Text>
          <Text>Subscriptios</Text>
        </View>
      </View>

      <View>
        <Text className="text-2xl font-bold">Create your account</Text>
        <Text className="">
          Start tracking your subscriptons and never miss a payment
        </Text>
      </View>

      <View>
        <Controller
          control={control}
          name="emailAddress"
          render={({ field: { onChange, onBlur, value } }) => (
            <View className="gap-2">
              <Text className="text-sm font-medium">Email Address</Text>
              <TextInput
                placeholder="Email"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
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
              <Text className="text-sm font-medium">Password</Text>
              <TextInput
                placeholder="Choose a strong password"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
              />
            </View>
          )}
        />
        <Text>Minimum 8 characters required</Text>

        {errors.password && <Text>{errors.password.message}</Text>}

        <Pressable className="bg-accent rounded-md py-2">
          Create Account
          
        </Pressable>
      </View>

      <Text>
        Already have an account?{" "}
        <Link href="/sign-up/sign-up" className="text-accent active:underline">
          Sign in
        </Link>
      </Text>
    </View>
  );
}
