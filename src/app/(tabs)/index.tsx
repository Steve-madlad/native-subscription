import SubscriptionCard from "@/components/subscription-card";
import UpcomingSubscriptionCard from "@/components/upcoming-subscription-card";
import {
  HOME_BALANCE,
  HOME_SUBSCRIPTIONS,
  UPCOMING_SUBSCRIPTIONS,
} from "@/constants/data";
import images from "@/constants/images";
import { useAuth, useUser } from "@clerk/expo";
import { usePostHog } from "posthog-react-native";
import ListHeading from "@components/list-heading";
import dayjs from "dayjs";
import { LogOut } from "lucide-react-native";
import { styled } from "nativewind";
import { useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  Text,
  View,
  type ListRenderItemInfo,
} from "react-native";
import { SafeAreaView as SafeArea } from "react-native-safe-area-context";

const SafeAreaView = styled(SafeArea);

export default function Home() {
  const posthog = usePostHog();
  const [expandedSubscriptionId, setExpandedSubscriptionId] = useState<
    string | null
  >(null);

  return (
    <SafeAreaView className="p-5 flex-1 bg-background font-sans-extrabold">
      <FlatList
        data={HOME_SUBSCRIPTIONS}
        extraData={expandedSubscriptionId}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View className="h-4" />}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={() => <HomeContnet />}
        ListEmptyComponent={
          <Text className="home-empty-state">No subscriptions yet.</Text>
        }
        contentContainerClassName="pb-25"
        renderItem={({ item }: ListRenderItemInfo<Subscription>) => (
          <SubscriptionCard
            {...item}
            expanded={expandedSubscriptionId === item.id}
            onPress={() => {
              const isExpanded = expandedSubscriptionId === item.id;
              if (!isExpanded) {
                posthog?.capture("subscription_card_expanded", {
                  subscription_category: item.category,
                  billing_frequency: item.billing,
                  subscription_status: item.status,
                });
              }
              setExpandedSubscriptionId(isExpanded ? null : item.id);
            }}
          />
        )}
      />
    </SafeAreaView>
  );
}

function HomeContnet() {
  const { signOut } = useAuth();
  const { isLoaded, isSignedIn, user } = useUser();
  const posthog = usePostHog();

  console.log({ user, isLoaded });

  return (
    <View>
      <View className="home-header">
        <View className="home-user">
          <Image
            className="home-avatar bg-accent"
            source={images.avatar}
          ></Image>
          <Text className="home-user-name">{user?.username}</Text>
        </View>

        {isSignedIn && (
          <Pressable
            onPress={() => {
              posthog?.capture("account_signed_out");
              void signOut();
            }}
          >
            <View className="border border-border p-3 rounded-full">
              <LogOut />
            </View>
          </Pressable>
        )}
      </View>

      <View className="home-balance-card">
        <Text className="home-balance-label">Balance</Text>
        <View className="home-balance-row ">
          <Text className="home-balance-amount">${HOME_BALANCE.amount}</Text>
          <Text className="home-balance-data text-white">
            {dayjs(HOME_BALANCE.nextRenewalDate).format("MM/DD")}
          </Text>
        </View>
      </View>

      <View>
        <ListHeading>Upcoming </ListHeading>
        <FlatList
          data={UPCOMING_SUBSCRIPTIONS}
          renderItem={({ item }: ListRenderItemInfo<UpcomingSubscription>) => (
            <UpcomingSubscriptionCard {...item} />
          )}
          keyExtractor={(item) => item.id}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          ListEmptyComponent={
            <Text className="home-empty-state=">No upcoming subscriptions</Text>
          }
        />
      </View>

      <ListHeading>All Subscriptions</ListHeading>
    </View>
  );
}

