
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
  params: Promise<{
    id: string;
    shareId: string;
  }>;
};

const updateShareSchema = z.object({
  isActive: z.boolean().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
}).refine(
  (data) =>
    data.isActive !== undefined || data.expiresAt !== undefined,
  {
    message: "Provide isActive or expiresAt to update",
  }
);

// PATCH: Update or deactivate a sharing link
export async function PATCH(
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

    const { id, shareId } = await params;
    const body = await request.json();

    const validation = updateShareSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid sharing link data",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const existingShare = await prisma.projectShare.findFirst({
      where: {
        id: shareId,
        projectId: id,
        project: {
          editorId: user.id,
        },
      },
    });

    if (!existingShare) {
      return NextResponse.json(
        { success: false, message: "Sharing link not found" },
        { status: 404 }
      );
    }

    const data: {
      isActive?: boolean;
      expiresAt?: Date | null;
    } = {};

    if (validation.data.isActive !== undefined) {
      data.isActive = validation.data.isActive;
    }

    if (validation.data.expiresAt !== undefined) {
      data.expiresAt = validation.data.expiresAt
        ? new Date(validation.data.expiresAt)
        : null;
    }

    const updatedShare = await prisma.projectShare.update({
      where: { id: shareId },
      data,
    });

    const baseUrl = (
      process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin
    ).replace(/\/$/, "");

    return NextResponse.json({
      success: true,
      message: "Sharing link updated successfully",
      share: {
        ...updatedShare,
        shareUrl: `${baseUrl}/shared/${updatedShare.token}`,
      },
    });
  } catch (error) {
    console.error("Update project share error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update sharing link" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a sharing link
export async function DELETE(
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

    const { id, shareId } = await params;

    const existingShare = await prisma.projectShare.findFirst({
      where: {
        id: shareId,
        projectId: id,
        project: {
          editorId: user.id,
        },
      },
      select: { id: true },
    });

    if (!existingShare) {
      return NextResponse.json(
        { success: false, message: "Sharing link not found" },
        { status: 404 }
      );
    }

    await prisma.projectShare.delete({
      where: { id: shareId },
    });

    return NextResponse.json({
      success: true,
      message: "Sharing link deleted successfully",
    });
  } catch (error) {
    console.error("Delete project share error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete sharing link" },
      { status: 500 }
    );
  }
}
