import { tabs } from "@/constants/data";
import { colors, components } from "@/constants/theme";
import { TabBarVisibilityContext } from "@/contexts/tab-bar-visibility";
import { cn } from "@/lib/utils";
import { Tabs } from "expo-router";
import { useState } from "react";
import { View, useColorScheme } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const tabBar = components.tabBar;
export default function TabLayout() {
  const [tabBarVisible, setTabBarVisible] = useState(true);
  const colorScheme = useColorScheme();

  const TabIcon = ({ focused, icon }: TabIconProps) => {
    return (
      <View className="tabs-icon">
        <View className={cn("tabs-pill text-white!", focused && "tabs-active")}>
          {icon}
        </View>
      </View>
    );
  };

  const insets = useSafeAreaInsets();
  return (
    <TabBarVisibilityContext.Provider value={setTabBarVisible}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          tabBarStyle: {
            position: "absolute",
            bottom: Math.max(insets.bottom, tabBar.horizontalInset),
            height: tabBar.height,
            marginHorizontal: tabBar.horizontalInset,
            borderRadius: tabBar.radius,
            backgroundColor: colorScheme === "dark" ? "#0b1220" : colors.primary,
            borderWidth: 0,
            borderTopWidth: 0,
            borderTopColor: "transparent",
            borderColor: "transparent",
            shadowColor: "transparent",
            shadowOpacity: 0,
            shadowOffset: { width: 0, height: 0 },
            elevation: 0,
            display: tabBarVisible ? "flex" : "none",
          },
          tabBarItemStyle: {
            paddingVertical: tabBar.height / 2 - tabBar.iconFrame / 1.6,
          },
          tabBarIconStyle: {
            width: tabBar.iconFrame,
            height: tabBar.iconFrame,
            alignItems: "center",
          },
        }}
      >
        {tabs.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              tabBarIcon: ({ focused }) => (
                <TabIcon focused={focused} icon={tab.icon} />
              ),
            }}
          />
        ))}
      </Tabs>
    </TabBarVisibilityContext.Provider>
  );
}
