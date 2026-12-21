
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
  params: Promise<{
    functionId: string;
    musicId: string;
  }>;
};

// DELETE: Remove a song from a wedding function
export async function DELETE(
  request: Request,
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

    const { functionId, musicId } = await params;

    // Verify that the function belongs to the logged-in editor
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

    // Delete only the selected song from this function
    const deleted = await prisma.functionMusic.deleteMany({
      where: {
        functionId,
        musicId,
      },
    });

    if (deleted.count === 0) {
      return NextResponse.json(
        { success: false, message: "Song not found in this function" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Music removed from function successfully",
    });
  } catch (error) {
    console.error("Remove function music error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to remove music" },
      { status: 500 }
    );
  }
}
