import { useSyncExternalStore } from "react";
import { useColorScheme as useRNColorScheme } from "react-native";

export function useColorScheme() {
  return useSyncExternalStore(
    () => () => {},
    useRNColorScheme,
    () => "light"
  );
}