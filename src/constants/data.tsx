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
    icon: <House color="white" />,
  },
  {
    name: "subscriptions",
    title: "Subscriptions",
    icon: <Wallet color="white" />,
  },
  {
    name: "insights",
    title: "Insights",
    icon: <ChartColumn color="white" />,
  },
  {
    name: "settings",
    title: "Settings",
    icon: <Settings color="white" />,
  },
];
