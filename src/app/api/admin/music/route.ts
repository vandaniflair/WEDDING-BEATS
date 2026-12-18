
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

// ==========================================
// VALIDATE REQUEST DATA
// ==========================================

const createMusicSchema = z.object({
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

  // NEW: Premium music option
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
// POST: CREATE MUSIC
// ==========================================

export async function POST(request: NextRequest) {
  try {
    // 1. Admin authentication

    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Admin access required.",
        },
        { status: 401 }
      );
    }

    // 2. Read request body

    const body = await request.json();

    // 3. Validate request body

    const validation = createMusicSchema.safeParse(body);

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

    // 5. Check existing YouTube video

    const existingMusic = await prisma.music.findFirst({
      where: {
        youtubeVideoId,
      },
      select: {
        id: true,
        musicName: true,
      },
    });

    if (existingMusic) {
      return NextResponse.json(
        {
          success: false,
          message: "This YouTube video has already been added.",
          existingMusic,
        },
        { status: 409 }
      );
    }

    // 6. Check selected category

    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        isActive: true,
      },
    });

    if (!category) {
      return NextResponse.json(
        {
          success: false,
          message: "Selected category was not found or is inactive.",
        },
        { status: 404 }
      );
    }

    // 7. Check selected tags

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

    // 8. Save music and its tags

    const music = await prisma.music.create({
      data: {
        musicName,
        youtubeUrl,
        youtubeVideoId,
        description: description || null,
        thumbnail: `https://img.youtube.com/vi/${youtubeVideoId}/hqdefault.jpg`,
        categoryId,

        // NEW: Save premium status
        isPremium,

        tags: {
          create: tagIds.map((tagId) => ({
            tag: {
              connect: {
                id: tagId,
              },
            },
          })),
        },
      },

      include: {
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    // 9. Return successful response

    return NextResponse.json(
      {
        success: true,
        message: "Music added successfully.",
        music,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create music API error:", error);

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
      {
        success: false,
        message: "Something went wrong while adding music.",
      },
      { status: 500 }
    );
  }
}

// ==========================================
// GET: FETCH ALL MUSIC (ADMIN)
// ==========================================

export async function GET() {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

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

    return NextResponse.json({
      success: true,
      music,
    });
  } catch (error) {
    console.error("Get music error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch music." },
      { status: 500 }
    );
  }
}
