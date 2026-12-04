import SubscriptionCard from "@/components/subscription-card";
import UpcomingSubscriptionCard from "@/components/upcoming-subscription-card";
import {
  HOME_BALANCE,
  HOME_SUBSCRIPTIONS,
  HOME_USER,
  UPCOMING_SUBSCRIPTIONS,
} from "@/constants/data";
import images from "@/constants/images";
import ListHeading from "@components/list-heading";
import dayjs from "dayjs";
import { Plus } from "lucide-react-native";
import { styled } from "nativewind";
import { useState } from "react";
import {
  FlatList,
  Image,
  Text,
  View,
  type ListRenderItemInfo,
} from "react-native";
import { SafeAreaView as SafeArea } from "react-native-safe-area-context";

const SafeAreaView = styled(SafeArea);

export default function index() {
  const [expandedSubscriptionId, setExpandedSubscriptionId] = useState<
    string | null
  >(null);

  return (
    <SafeAreaView className="p-5 flex-1 bg-background font-sans-extrabold">
      <View className="home-header">
        <View className="home-user">
          <Image className="home-avatar" source={images.avatar}></Image>
          <Text className="home-user-name">{HOME_USER.name}</Text>
        </View>

        <View className="border border-border p-3 rounded-full">
          <Plus />
        </View>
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
        <ListHeading>Upcoming</ListHeading>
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

      <View>
        <ListHeading>All Subscriptions</ListHeading>

        <SubscriptionCard
          {...HOME_SUBSCRIPTIONS[0]}
          expanded={expandedSubscriptionId === HOME_SUBSCRIPTIONS[0].id}
          onPress={() =>
            setExpandedSubscriptionId(
              expandedSubscriptionId === HOME_SUBSCRIPTIONS[0].id
                ? null
                : HOME_SUBSCRIPTIONS[0].id,
            )
          }
        />
      </View>
    </SafeAreaView>
  );
}
