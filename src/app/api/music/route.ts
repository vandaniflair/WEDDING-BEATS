
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const music = await prisma.music.findMany({
      include: {
        category: {
          include: {
            parent: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const formattedMusic = music.map((item) => ({
      id: item.id,
      musicName: item.musicName,
      youtubeUrl: item.youtubeUrl,
      createdAt: item.createdAt,
      category: item.category
        ? {
            id: item.category.id,
            name: item.category.name,
            parent: item.category.parent
              ? {
                  id: item.category.parent.id,
                  name: item.category.parent.name,
                }
              : null,
          }
        : null,
      tags: item.tags.map((musicTag) => ({
        id: musicTag.tag.id,
        name: musicTag.tag.name,
      })),
    }));

    return NextResponse.json({
      success: true,
      music: formattedMusic,
    });
  } catch (error) {
    console.error("Get music API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch music.",
      },
      { status: 500 }
    );
  }
}
