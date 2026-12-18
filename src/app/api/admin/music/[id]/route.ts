
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// ==========================================
// VALIDATION SCHEMA
// ==========================================

const updateMusicSchema = z.object({
  musicName: z
    .string()
    .trim()
    .min(2, "Music name must contain at least 2 characters.")
    .max(150, "Music name cannot exceed 150 characters."),

  youtubeUrl: z
    .string()
    .trim()
    .url("Please enter a valid YouTube URL."),

  categoryId: z
    .string()
    .uuid("Please select a valid category."),

  tagIds: z
    .array(z.string().uuid())
    .optional()
    .default([])
    .transform((ids) => [...new Set(ids)]),

  description: z
    .string()
    .trim()
    .max(1000, "Description cannot exceed 1000 characters.")
    .optional()
    .nullable(),

  // Premium music option
  isPremium: z.boolean().optional().default(false),
});

// ==========================================
// EXTRACT YOUTUBE VIDEO ID
// ==========================================

function getYouTubeVideoId(urlString: string): string | null {
  try {
    const url = new URL(urlString);

    const hostname = url.hostname.toLowerCase();

    const allowedHosts = [
      "youtube.com",
      "www.youtube.com",
      "m.youtube.com",
      "music.youtube.com",
      "youtu.be",
      "www.youtu.be",
    ];

    if (!allowedHosts.includes(hostname)) {
      return null;
    }

    let videoId: string | null = null;

    if (hostname.includes("youtu.be")) {
      videoId = url.pathname.split("/").filter(Boolean)[0] || null;
    } else if (url.pathname === "/watch") {
      videoId = url.searchParams.get("v");
    } else {
      const match = url.pathname.match(
        /^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/
      );

      videoId = match?.[1] || null;
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return null;
    }

    return videoId;
  } catch {
    return null;
  }
}

// ==========================================
// GET: FETCH SINGLE MUSIC
// ==========================================

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const music = await prisma.music.findUnique({
      where: { id },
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
    });

    if (!music) {
      return NextResponse.json(
        { success: false, message: "Music not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      music: {
        id: music.id,
        musicName: music.musicName,
        youtubeUrl: music.youtubeUrl,
        youtubeVideoId: music.youtubeVideoId,
        description: music.description,
        thumbnail: music.thumbnail,

        categoryId: music.categoryId,
        category: music.category,

        tags: music.tags.map((item) => ({
          id: item.tag.id,
          name: item.tag.name,
        })),

        // Premium status
        isPremium: music.isPremium,

        createdAt: music.createdAt,
        updatedAt: music.updatedAt,
      },
    });
  } catch (error) {
    console.error("Get single music error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch music." },
      { status: 500 }
    );
  }
}

// ==========================================
// PUT: UPDATE MUSIC
// ==========================================

export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // 1. Admin authentication

    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    // 2. Get ID and request body

    const { id } = await context.params;
    const body = await request.json();

    // 3. Validate request data

    const validation = updateMusicSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check the submitted information.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      musicName,
      youtubeUrl,
      categoryId,
      tagIds,
      description,
      isPremium,
    } = validation.data;

    // 4. Extract YouTube video ID

    const youtubeVideoId = getYouTubeVideoId(youtubeUrl);

    if (!youtubeVideoId) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid YouTube video URL.",
        },
        { status: 400 }
      );
    }

    // 5. Check whether music exists

    const existingMusic = await prisma.music.findUnique({
      where: { id },
      select: {
        id: true,
        youtubeVideoId: true,
      },
    });

    if (!existingMusic) {
      return NextResponse.json(
        { success: false, message: "Music not found." },
        { status: 404 }
      );
    }

    // 6. Check duplicate YouTube video

    const duplicateMusic = await prisma.music.findFirst({
      where: {
        youtubeVideoId,
        NOT: {
          id,
        },
      },
      select: {
        id: true,
      },
    });

    if (duplicateMusic) {
      return NextResponse.json(
        {
          success: false,
          message: "This YouTube video has already been added.",
        },
        { status: 409 }
      );
    }

    // 7. Check selected category

    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          message: "Selected category was not found or is inactive.",
        },
        { status: 400 }
      );
    }

    // 8. Check selected tags

    if (tagIds.length > 0) {
      const existingTags = await prisma.tag.findMany({
        where: {
          id: {
            in: tagIds,
          },
        },
        select: {
          id: true,
        },
      });

      if (existingTags.length !== tagIds.length) {
        return NextResponse.json(
          {
            success: false,
            message: "One or more selected tags do not exist.",
          },
          { status: 400 }
        );
      }
    }

    // 9. Update music and tag associations

    const updatedMusic = await prisma.music.update({
      where: { id },

      data: {
        musicName,
        youtubeUrl,
        youtubeVideoId,
        description: description || null,

        thumbnail: `https://img.youtube.com/vi/${youtubeVideoId}/hqdefault.jpg`,

        category: {
          connect: { id: categoryId },
        },

        // Save premium status
        isPremium,

        tags: {
          deleteMany: {},
          create: tagIds.map((tagId) => ({
            tag: {
              connect: { id: tagId },
            },
          })),
        },
      },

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
    });

    // 10. Return updated music

    return NextResponse.json({
      success: true,
      message: "Music updated successfully.",

      music: {
        id: updatedMusic.id,
        musicName: updatedMusic.musicName,
        youtubeUrl: updatedMusic.youtubeUrl,
        youtubeVideoId: updatedMusic.youtubeVideoId,
        description: updatedMusic.description,
        thumbnail: updatedMusic.thumbnail,

        categoryId: updatedMusic.categoryId,
        category: updatedMusic.category,

        tags: updatedMusic.tags.map((item) => ({
          id: item.tag.id,
          name: item.tag.name,
        })),

        isPremium: updatedMusic.isPremium,

        createdAt: updatedMusic.createdAt,
        updatedAt: updatedMusic.updatedAt,
      },
    });
  } catch (error) {
    console.error("Update music error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This YouTube video has already been added.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to update music." },
      { status: 500 }
    );
  }
}
