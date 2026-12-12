import { cloneElement, isValidElement, type ReactElement } from "react";
import { Image, type ImageSourcePropType, View, useColorScheme } from "react-native";
import { colors } from "@/constants/theme";

interface SubscriptionIconProps {
  icon: ImageSourcePropType | React.ReactElement;
  size?: number;
  variant?: "default" | "upcoming";
}

export default function SubscriptionIcon({ icon, size = 64, variant = "default" }: SubscriptionIconProps) {
  const isDark = useColorScheme() === "dark";
  const frameStyle = {
    width: size,
    height: size,
    borderRadius: Math.round(size * 0.16),
    backgroundColor: isDark
      ? variant === "upcoming"
        ? colors.iconTileDark
        : colors.subscriptionIconTileDark
      : variant === "upcoming"
        ? colors.muted
        : colors.iconTileLight,
    borderWidth: variant === "upcoming" ? 1 : 0,
    borderColor: variant === "upcoming" ? colors.border : "transparent",
    alignItems: "center" as const,
    justifyContent: "center" as const,
    flexShrink: 0 as const,
  };
  const markSize = Math.round(size * 0.66);

  return (
    <View style={frameStyle}>
      {isValidElement(icon) ? (
        cloneElement(icon as ReactElement<{ color?: string; size?: number }>, {
          size: markSize,
        })
      ) : (
        <Image
          source={icon as ImageSourcePropType}
          resizeMode="contain"
          style={{
            width: markSize,
            height: markSize,
          }}
        />
      )}
    </View>
  );
}
