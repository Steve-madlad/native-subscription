import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { Loader2, LucideProps } from "lucide-react-native";
import { useEffect } from "react";

export function LoadingSpinner({
  className,
  ...props
}: LucideProps) {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 1000 }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <Animated.View className={className} style={animatedStyle}>
      <Loader2 {...props} />
    </Animated.View>
  );
}