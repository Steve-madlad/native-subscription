import { icons } from "@/constants/icons";
import { cn } from "@/lib/utils";
import dayjs from "dayjs";
import { X } from "lucide-react-native";
import { usePostHog } from "posthog-react-native";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Animated,
  KeyboardAvoidingView,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useColorScheme,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const FREQUENCIES = ["Monthly", "Yearly"] as const;
const CATEGORIES = [
  "Entertainment",
  "AI Tools",
  "Developer Tools",
  "Design",
  "Productivity",
  "Cloud",
  "Music",
  "Other",
] as const;

type Frequency = (typeof FREQUENCIES)[number];
type Category = (typeof CATEGORIES)[number];

const CATEGORY_COLORS: Record<Category, string> = {
  Entertainment: "#ffe2e2",
  "AI Tools": "#b8d4e3",
  "Developer Tools": "#e8def8",
  Design: "#f5c542",
  Productivity: "#b8e8d0",
  Cloud: "#e0edff",
  Music: "#f5e4ff",
  Other: "#f6eecf",
};

interface CreateSubscriptionModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (subscription: Subscription) => void;
}

export default function CreateSubscriptionModal({
  visible,
  onClose,
  onCreate,
}: CreateSubscriptionModalProps) {
  const posthog = usePostHog();
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [frequency, setFrequency] = useState<Frequency>("Monthly");
  const [category, setCategory] = useState<Category>("Other");
  const [showErrors, setShowErrors] = useState(false);
  const [translateY] = useState(() => new Animated.Value(windowHeight));
  const [backdropOpacity] = useState(() => new Animated.Value(0));
  const [isClosing, setIsClosing] = useState(false);

  const parsedPrice = Number(price);
  const hasValidPrice =
    price.trim().length > 0 && Number.isFinite(parsedPrice) && parsedPrice > 0;
  const isValid = name.trim().length > 0 && hasValidPrice;

  const resetForm = () => {
    setName("");
    setPrice("");
    setFrequency("Monthly");
    setCategory("Other");
    setShowErrors(false);
  };

  const closeDrawer = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: windowHeight,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (!finished) return;
      resetForm();
      setIsClosing(false);
      onClose();
    });
  }, [backdropOpacity, isClosing, onClose, translateY, windowHeight]);

  useEffect(() => {
    if (!visible) return;

    translateY.setValue(windowHeight);
    backdropOpacity.setValue(0);
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        damping: 28,
        stiffness: 240,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [backdropOpacity, translateY, visible, windowHeight]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gestureState) =>
          gestureState.dy > 6 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
        onPanResponderMove: (_, gestureState) => {
          if (gestureState.dy > 0) translateY.setValue(gestureState.dy);
        },
        onPanResponderRelease: (_, gestureState) => {
          if (gestureState.dy > 110 || gestureState.vy > 0.8) {
            closeDrawer();
            return;
          }

          Animated.spring(translateY, {
            toValue: 0,
            damping: 24,
            stiffness: 240,
            useNativeDriver: true,
          }).start();
        },
      }),
    [closeDrawer, translateY],
  );

  const handleSubmit = () => {
    setShowErrors(true);
    if (!isValid) return;

    const startDate = dayjs();
    const renewalDate = startDate
      .add(1, frequency === "Monthly" ? "month" : "year")
      .toISOString();

    const subscription: Subscription = {
      id:
        "subscription-" +
        Date.now().toString(36) +
        "-" +
        Math.random().toString(36).slice(2, 8),
      name: name.trim(),
      price: parsedPrice,
      currency: "USD",
      frequency,
      billing: frequency,
      category,
      status: "active",
      startDate: startDate.toISOString(),
      renewalDate,
      icon: icons.wallet,
      color: CATEGORY_COLORS[category],
    };

    onCreate(subscription);
    try {
      posthog?.capture("subscription_created", {
        subscription_category: category,
        billing_frequency: frequency,
      });
    } catch (error) {
      if (__DEV__) {
        console.warn("PostHog could not capture subscription_created.", error);
      }
    }

    closeDrawer();
  };

  if (!visible) return null;

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 1000,
        elevation: 1000,
      }}
    >
      <Animated.View
        pointerEvents="none"
        className="absolute inset-0 bg-black/50"
        style={{ opacity: backdropOpacity }}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close new subscription drawer"
        className="absolute inset-0"
        onPress={closeDrawer}
      />

      <KeyboardAvoidingView
        pointerEvents="box-none"
        className="absolute inset-0 justify-end"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Animated.View
          className="drawer-container"
          style={{
            paddingBottom: insets.bottom,
            transform: [{ translateY }],
          }}
        >
          <View {...panResponder.panHandlers}>
            <View className="mb-3 mt-3 h-1.5 w-10 self-center rounded-full bg-foreground/30" />
            <View className="modal-header">
              <Text className="modal-title">New Subscription</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                className="modal-close"
                hitSlop={8}
                onPress={closeDrawer}
              >
                <X size={18} color={colorScheme === "dark" ? "#f9fafb" : "#081126"} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerClassName="modal-body"
          >
            <View className="auth-field">
              <Text className="auth-label">Name</Text>
              <TextInput
                accessibilityLabel="Subscription name"
                className={cn(
                  "auth-input",
                  showErrors && !name.trim() && "auth-input-error",
                )}
                placeholder="e.g. Netflix"
                placeholderTextColor={colorScheme === "dark" ? "#9ca3af" : "#77756d"}
                returnKeyType="next"
                value={name}
                onChangeText={setName}
              />
              {showErrors && !name.trim() && (
                <Text className="auth-error">Enter a subscription name.</Text>
              )}
            </View>

            <View className="auth-field">
              <Text className="auth-label">Price</Text>
              <TextInput
                accessibilityLabel="Subscription price"
                className={cn(
                  "auth-input",
                  showErrors && !hasValidPrice && "auth-input-error",
                )}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor={colorScheme === "dark" ? "#9ca3af" : "#77756d"}
                value={price}
                onChangeText={setPrice}
              />
              {showErrors && !hasValidPrice && (
                <Text className="auth-error">
                  Enter a price greater than zero.
                </Text>
              )}
            </View>

            <View className="auth-field">
              <Text className="auth-label">Frequency</Text>
              <View className="picker-row">
                {FREQUENCIES.map((option) => {
                  const isSelected = frequency === option;
                  return (
                    <Pressable
                      key={option}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      className={cn(
                        "picker-option",
                        isSelected && "picker-option-active",
                      )}
                      onPress={() => setFrequency(option)}
                    >
                      <Text
                        className={cn(
                          "picker-option-text",
                          isSelected && "picker-option-text-active",
                        )}
                      >
                        {option}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View className="auth-field">
              <Text className="auth-label">Category</Text>
              <View className="category-scroll">
                {CATEGORIES.map((option) => {
                  const isSelected = category === option;
                  return (
                    <Pressable
                      key={option}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      className={cn(
                        "category-chip",
                        isSelected && "category-chip-active",
                      )}
                      onPress={() => setCategory(option)}
                    >
                      <Text
                        className={cn(
                          "category-chip-text",
                          isSelected && "category-chip-text-active",
                        )}
                      >
                        {option}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !isValid }}
              className={cn("auth-button", !isValid && "auth-button-disabled")}
              onPress={handleSubmit}
            >
              <Text className="auth-button-text text-white!">Add Subscription</Text>
            </Pressable>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}
