
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    token: string;
  }>;
};

// GET: Publicly retrieve shared wedding project information
export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { token } = await params;

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid sharing link",
        },
        { status: 400 }
      );
    }

    // Find the sharing link.
    const share = await prisma.projectShare.findUnique({
      where: {
        token,
      },
      select: {
        id: true,
        isActive: true,
        expiresAt: true,
        project: {
          select: {
            id: true,
            projectName: true,
            weddingDate: true,
            weddingLocation: true,
            description: true,

            client: {
              select: {
                name: true,
              },
            },

            functions: {
              orderBy: {
                functionDate: "asc",
              },
              select: {
                id: true,
                functionName: true,
                functionDate: true,
                description: true,

                music: {
                  orderBy: [
                    { sortOrder: "asc" },
                    { addedAt: "asc" },
                  ],
                  select: {
                    id: true,
                    sortOrder: true,

                    music: {
                      select: {
                        id: true,
                        musicName: true,
                        youtubeUrl: true,
                        youtubeVideoId: true,
                        description: true,
                        thumbnail: true,
                        isPremium: true,

                        category: {
                          select: {
                            name: true,
                            slug: true,
                          },
                        },

                        tags: {
                          select: {
                            tag: {
                              select: {
                                name: true,
                                slug: true,
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!share) {
      return NextResponse.json(
        {
          success: false,
          message: "Sharing link not found",
        },
        { status: 404 }
      );
    }

    // Check whether the editor has disabled this link.
    if (!share.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "This sharing link is no longer active",
        },
        { status: 403 }
      );
    }

    // Check whether the sharing link has expired.
    if (share.expiresAt && share.expiresAt <= new Date()) {
      return NextResponse.json(
        {
          success: false,
          message: "This sharing link has expired",
        },
        { status: 410 }
      );
    }

    // Return only information intended for the client.
    return NextResponse.json(
      {
        success: true,
        project: {
          ...share.project,
          functions: share.project.functions.map((item) => ({
            ...item,
            music: item.music.map((entry) => ({
              ...entry,
              music: {
                ...entry.music,
                tags: entry.music.tags.map((tagItem) => tagItem.tag),
              },
            })),
          })),
        },
      },
      {
        headers: {
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      }
    );
  } catch (error) {
    console.error("Public shared project error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load shared wedding project",
      },
      { status: 500 }
    );
  }
}
