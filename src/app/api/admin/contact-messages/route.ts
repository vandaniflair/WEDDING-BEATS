import { NextResponse, NextRequest } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

import { z } from "zod";

export async function GET() {
  try {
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

    const messages = await prisma.contactMessage.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error("Get contact messages error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch contact messages.",
      },
      { status: 500 }
    );
  }
}

// Validate selected IDs
const deleteSchema = z.object({
  ids: z
    .array(z.string().uuid())
    .min(1, "Please select at least one message.")
    .max(100, "You can delete up to 100 messages at once."),
});

// DELETE: Delete multiple contact messages
export async function DELETE(request: NextRequest) {
  try {
    // Check admin authentication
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

    // Read request body
    const body = await request.json();

    // Validate IDs
    const validation = deleteSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select valid contact messages.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { ids } = validation.data;

    // Delete selected records
    const result = await prisma.contactMessage.deleteMany({
      where: {
        id: {
          in: ids,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: `${result.count} contact message(s) deleted successfully.`,
      deletedCount: result.count,
    });
  } catch (error) {
    console.error("Delete contact messages error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete contact messages.",
      },
      { status: 500 }
    );
  }
}