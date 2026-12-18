
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { getUserSubscription } from "@/lib/subscription";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Please log in to view your subscription.",
        },
        { status: 401 }
      );
    }

    const subscription = await getUserSubscription(user.id);

    return NextResponse.json({
      success: true,
      subscription: {
        planName: subscription.plan.name,
        planCode: subscription.plan.code,
        billingCycle: subscription.billingCycle,
        status: subscription.status,
        monthlyPrice: subscription.plan.monthlyPrice,
        yearlyPrice: subscription.plan.yearlyPrice,
        currency: subscription.plan.currency,
        features: subscription.plan.features,
        maxProjects: subscription.plan.maxProjects,
        startedAt: subscription.startedAt,
        currentPeriodEnd: subscription.currentPeriodEnd,
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
        hasPremiumAccess: subscription.hasPremiumAccess,
      },
    });
  } catch (error) {
    console.error("Subscription API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve subscription information.",
      },
      { status: 500 }
    );
  }
}
