
import { prisma } from "@/lib/prisma";



export async function getEditorSubscriptionAccess(userId: string) {
  const now = new Date();

  const subscriptions = await prisma.subscription.findMany({
      where: {
          userId,
          status: {
              in: ["ACTIVE", "CANCELLED", "EXPIRED"],
          },
          plan: {
              code: {
                  not: "FREE",
              },
          },
      },
      include: {
          plan: true,
      },
      orderBy: {
          createdAt: "desc",
      },
  });

  // A paid subscription is valid while active, or when
  // cancellation is scheduled for the end of its paid period.
  const validSubscription = subscriptions.find((subscription) => {
      const periodIsValid =
          subscription.currentPeriodEnd !== null &&
          subscription.currentPeriodEnd > now;

      return (
          periodIsValid &&
          (
              subscription.status === "ACTIVE" ||
              (
                  subscription.status === "CANCELLED" &&
                  subscription.cancelAtPeriodEnd
              )
          )
      );
  });

  const hasEverPaidSubscription = subscriptions.length > 0;
  const hasPaidAccess = Boolean(validSubscription);

  return {
      hasPaidAccess,
      hasEverPaidSubscription,
      isReadOnly: hasEverPaidSubscription && !hasPaidAccess,
      subscription: validSubscription ?? null,
  };
}



export async function getUserSubscription(userId: string) {
  const now = new Date();

  const subscriptions = await prisma.subscription.findMany({
    where: {
      userId,
      status: "ACTIVE",
    },
    include: {
      plan: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // Find the latest subscription that is still valid.
  const activeSubscription = subscriptions.find((subscription) => {
    if (subscription.plan.code === "FREE") {
      return true;
    }

    return (
      subscription.currentPeriodEnd !== null &&
      subscription.currentPeriodEnd > now
    );
  });

  if (activeSubscription) {
    return {
      subscriptionId: activeSubscription.id,
      plan: activeSubscription.plan,
      billingCycle: activeSubscription.billingCycle,
      status: activeSubscription.status,
      startedAt: activeSubscription.startedAt,
      currentPeriodEnd: activeSubscription.currentPeriodEnd,
      cancelAtPeriodEnd: activeSubscription.cancelAtPeriodEnd,
      hasPremiumAccess: activeSubscription.plan.code !== "FREE",
    };
  }

  // If no valid subscription exists, use the Free plan.
  const freePlan = await prisma.subscriptionPlan.findUnique({
    where: {
      code: "FREE",
    },
  });

  if (!freePlan) {
    throw new Error("Free subscription plan is not configured.");
  }

  return {
    subscriptionId: null,
    plan: freePlan,
    billingCycle: null,
    status: "ACTIVE",
    startedAt: null,
    currentPeriodEnd: null,
    cancelAtPeriodEnd: false,
    hasPremiumAccess: false,
  };
}
