import { ChartColumn, House, Settings, Wallet } from "lucide-react-native";
import { ReactNode } from "react";

type Tab = {
  name: string;
  title: string;
  icon?: ReactNode;
};

export const tabs: Tab[] = [
  {
    name: "index",
    title: "Home",
    icon: <House />,
  },
  {
    name: "subscriptions",
    title: "Subscriptions",
    icon: <Wallet />,
  },
  {
    name: "insights",
    title: "Insights",
    icon: <ChartColumn />,
  },
  {
    name: "settings",
    title: "Settings",
    icon: <Settings />,
  },
];
