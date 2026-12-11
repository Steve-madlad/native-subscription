import type { Href } from "expo-router";

export function getSubscriptionDetailsHref(
  subscription: Subscription,
): Href {
  return {
    pathname: "/subscriptions/[id]",
    params: {
      id: subscription.id,
      name: subscription.name,
      price: String(subscription.price),
      currency: subscription.currency,
      billing: subscription.billing,
      plan: subscription.plan,
      category: subscription.category,
      paymentMethod: subscription.paymentMethod,
      status: subscription.status,
      startDate: subscription.startDate,
      renewalDate: subscription.renewalDate,
      color: subscription.color,
    },
  };
}
