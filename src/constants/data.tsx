import { Ionicons } from "@expo/vector-icons";
import { ChartColumn, House, Settings, Wallet } from "lucide-react-native";
import { ReactNode } from "react";
import { icons } from "./icons";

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

export const HOME_USER = {
  name: "Steve Madlad",
};

export const HOME_BALANCE = {
  amount: 2489.48,
  nextRenewalDate: "2026-03-18T09:00:00.000Z",
};

export const UPCOMING_SUBSCRIPTIONS: UpcomingSubscription[] = [
  {
    id: "spotify",
    icon: icons.spotify,
    name: "Spotify",
    price: 5.99,
    currency: "USD",
    daysLeft: 2,
  },
  {
    id: "notion",
    icon: icons.notion,
    name: "Notion",
    price: 12.0,
    currency: "USD",
    daysLeft: 4,
  },
  {
    id: "figma",
    icon: icons.figma,
    name: "Figma",
    price: 15.0,
    currency: "USD",
    daysLeft: 6,
  },
];

export const HOME_SUBSCRIPTIONS: Subscription[] = [
  {
    id: "adobe-creative-cloud",
    icon: icons.adobe,
    name: "Adobe Creative Cloud",
    plan: "Teams Plan",
    category: "Design",
    paymentMethod: "Visa ending in 8530",
    status: "active",
    startDate: "2025-03-20T10:00:00.000Z",
    price: 77.49,
    currency: "USD",
    billing: "Monthly",
    renewalDate: "2026-03-20T10:00:00.000Z",
    color: "#f5c542",
  },
  {
    id: "github-pro",
    icon: icons.github,
    name: "GitHub Pro",
    plan: "Developer",
    category: "Developer Tools",
    paymentMethod: "Mastercard ending in 2408",
    status: "active",
    startDate: "2024-11-24T10:00:00.000Z",
    price: 9.99,
    currency: "USD",
    billing: "Monthly",
    renewalDate: "2026-03-24T10:00:00.000Z",
    color: "#e8def8",
  },
  {
    id: "claude-pro",
    icon: icons.claude,
    name: "Claude Pro",
    plan: "Pro Plan",
    category: "AI Tools",
    paymentMethod: "Amex ending in 1010",
    status: "paused",
    startDate: "2025-06-27T10:00:00.000Z",
    price: 20.0,
    currency: "USD",
    billing: "Monthly",
    renewalDate: "2026-03-27T10:00:00.000Z",
    color: "#b8d4e3",
  },
  {
    id: "canva-pro",
    icon: icons.canva,
    name: "Canva Pro",
    plan: "Yearly Access",
    category: "Design",
    paymentMethod: "Visa ending in 7784",
    status: "cancelled",
    startDate: "2024-04-02T10:00:00.000Z",
    price: 119.99,
    currency: "USD",
    billing: "Yearly",
    renewalDate: "2026-04-02T10:00:00.000Z",
    color: "#b8e8d0",
  },
  {
    id: "netflix-standard",
    icon: <Ionicons name="film-outline" size={34} color="#e50914" />,
    name: "Netflix",
    plan: "Standard",
    category: "Entertainment",
    paymentMethod: "Visa ending in 4242",
    status: "active",
    startDate: "2025-08-10T10:00:00.000Z",
    price: 15.49,
    currency: "USD",
    billing: "Monthly",
    renewalDate: "2026-04-10T10:00:00.000Z",
    color: "#ffe2e2",
  },
  {
    id: "youtube-premium",
    icon: <Ionicons name="logo-youtube" size={34} color="#ff0033" />,
    name: "YouTube Premium",
    plan: "Individual",
    category: "Entertainment",
    paymentMethod: "Mastercard ending in 1111",
    status: "active",
    startDate: "2025-11-04T10:00:00.000Z",
    price: 13.99,
    currency: "USD",
    billing: "Monthly",
    renewalDate: "2026-04-04T10:00:00.000Z",
    color: "#ffe6dc",
  },
  {
    id: "icloud-plus",
    icon: <Ionicons name="logo-apple" size={34} color="#333333" />,
    name: "iCloud+",
    plan: "200 GB",
    category: "Cloud Storage",
    paymentMethod: "Apple Pay",
    status: "active",
    startDate: "2025-09-16T10:00:00.000Z",
    price: 2.99,
    currency: "USD",
    billing: "Monthly",
    renewalDate: "2026-04-16T10:00:00.000Z",
    color: "#e4efff",
  },
  {
    id: "dropbox-plus",
    icon: <Ionicons name="logo-dropbox" size={34} color="#0061ff" />,
    name: "Dropbox Plus",
    plan: "2 TB",
    category: "Cloud Storage",
    paymentMethod: "Visa ending in 8080",
    status: "active",
    startDate: "2025-12-21T10:00:00.000Z",
    price: 11.99,
    currency: "USD",
    billing: "Monthly",
    renewalDate: "2026-04-21T10:00:00.000Z",
    color: "#e0edff",
  },
];
