import { createContext } from "react";

export const TabBarVisibilityContext = createContext<(visible: boolean) => void>(
  () => {},
);
