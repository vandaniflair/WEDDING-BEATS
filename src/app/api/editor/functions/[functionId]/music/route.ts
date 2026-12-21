
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const addMusicSchema = z.object({
  musicId: z.string().uuid("Invalid music ID"),
});

type RouteContext = {
  params: Promise<{
    functionId: string;
  }>;
};

// GET: Get all music added to a wedding function
export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { functionId } = await params;

    // Check that this function belongs to the logged-in editor
    const weddingFunction = await prisma.projectFunction.findFirst({
      where: {
        id: functionId,
        project: {
          editorId: user.id,
        },
      },
    });

    if (!weddingFunction) {
      return NextResponse.json(
        { success: false, message: "Wedding function not found" },
        { status: 404 }
      );
    }

    const functionMusic = await prisma.functionMusic.findMany({
      where: {
        functionId,
      },
      include: {
        music: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
            tags: {
              include: {
                tag: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: [
        { sortOrder: "asc" },
        { addedAt: "asc" },
      ],
    });

    return NextResponse.json({
      success: true,
      music: functionMusic,
    });
  } catch (error) {
    console.error("Get function music error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch function music" },
      { status: 500 }
    );
  }
}

// POST: Add music to a wedding function
export async function POST(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { functionId } = await params;
    const body = await request.json();

    const validation = addMusicSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request data",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { musicId } = validation.data;

    // Check function ownership
    const weddingFunction = await prisma.projectFunction.findFirst({
      where: {
        id: functionId,
        project: {
          editorId: user.id,
        },
      },
    });

    if (!weddingFunction) {
      return NextResponse.json(
        { success: false, message: "Wedding function not found" },
        { status: 404 }
      );
    }

    // Only active songs can be added
    const selectedMusic = await prisma.music.findFirst({
      where: {
        id: musicId,
        status: "ACTIVE",
      },
    });

    if (!selectedMusic) {
      return NextResponse.json(
        { success: false, message: "Music not found or inactive" },
        { status: 404 }
      );
    }

    // Find the next playlist position
    const lastMusic = await prisma.functionMusic.findFirst({
      where: {
        functionId,
      },
      orderBy: {
        sortOrder: "desc",
      },
      select: {
        sortOrder: true,
      },
    });

    const nextSortOrder = (lastMusic?.sortOrder ?? -1) + 1;

    const addedMusic = await prisma.functionMusic.create({
      data: {
        functionId,
        musicId,
        sortOrder: nextSortOrder,
      },
      include: {
        music: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
            tags: {
              include: {
                tag: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Music added to function successfully",
        functionMusic: addedMusic,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Add function music error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This song has already been added to this function",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to add music to function" },
      { status: 500 }
    );
  }
}
