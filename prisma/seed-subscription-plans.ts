import "dotenv/config";

import { prisma } from "../src/lib/prisma";

const plans = [
  {
    code: "FREE",
    name: "Free",
    description: "Explore free wedding music.",
    monthlyPrice: 0,
    yearlyPrice: 0,
    currency: "INR",
    maxProjects: 0,
    sortOrder: 1,
    features: [
      "Access to free music",
      "Browse music categories",
      "Search wedding songs",
      "YouTube previews",
      "Save favourite songs",
    ],
  },
  {
    code: "PREMIUM",
    name: "Premium",
    description: "For creators and wedding enthusiasts.",
    monthlyPrice: 19900,
    yearlyPrice: 199900,
    currency: "INR",
    maxProjects: 3,
    sortOrder: 2,
    features: [
      "Everything in Free",
      "Access to premium music",
      "Unlimited personal playlists",
      "Create up to 3 wedding projects",
      "Add songs to projects",
      "Send songs for client approval",
      "Track client approvals",
    ],
  },
  {
    code: "STUDIO",
    name: "Studio",
    description: "For professional wedding video editors.",
    monthlyPrice: 49900,
    yearlyPrice: 499900,
    currency: "INR",
    maxProjects: null,
    sortOrder: 3,
    features: [
      "Everything in Premium",
      "Unlimited wedding projects",
      "Professional editor tools",
      "Client approval dashboard",
      "Multiple songs per project",
      "Organise songs by wedding function",
      "Priority support",
    ],
  },
];

async function main() {
  for (const plan of plans) {
    await prisma.subscriptionPlan.upsert({
      where: { code: plan.code },
      update: plan,
      create: plan,
    });
  }

  console.log("Subscription plans created successfully.");
}

main()
  .catch((error) => {
    console.error("Subscription plan seed error:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
