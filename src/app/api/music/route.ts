
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getUserSubscription } from "@/lib/subscription";

export async function GET() {
  try {
    // Check logged-in user
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login to explore music.",
        },
        { status: 401 }
      );
    }

    // Check subscription
    const subscription = await getUserSubscription(user.id);

    const hasPremiumAccess =
      user.role === "ADMIN" || subscription.hasPremiumAccess;

    // Fetch music based on subscription
    const music = await prisma.music.findMany({
      where: {
        status: "ACTIVE",

        // Free users only get free music
        ...(hasPremiumAccess ? {} : { isPremium: false }),

        category: {
          isActive: true,
        },
      },
      select: {
        id: true,
        musicName: true,
        youtubeUrl: true,
        createdAt: true,
        isPremium: true,
        category: {
          select: {
            id: true,
            name: true,
            parent: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },

        tags: {
          select: {
            tag: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Format tags for frontend
    const formattedMusic = music.map((item) => ({
      ...item,
      tags: item.tags.map((musicTag) => musicTag.tag),
    }));

    return NextResponse.json(
      {
        success: true,
        hasPremiumAccess,
        totalMusic: formattedMusic.length,
        music: formattedMusic,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );

  } catch (error) {
    console.error("Public music API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch music.",
      },
      { status: 500 }
    );
  }
}
