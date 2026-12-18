
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const tagSchema = z.object({
  name: z.string().trim().min(2).max(50),
});

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// GET: List existing tags
export async function GET() {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const tags = await prisma.tag.findMany({
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ success: true, tags });
  } catch (error) {
    console.error("Get tags error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load tags." },
      { status: 500 }
    );
  }
}

// POST: Create a tag
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const validation = tagSchema.safeParse(await request.json());

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid tag name." },
        { status: 400 }
      );
    }

    const { name } = validation.data;

    const existing = await prisma.tag.findFirst({
      where: {
        name: { equals: name, mode: "insensitive" },
      },
    });

    if (existing) {
      return NextResponse.json({
        success: true,
        message: "This tag already exists.",
        tag: existing,
        alreadyExists: true,
      });
    }

    const tag = await prisma.tag.create({
      data: {
        name,
        slug: makeSlug(name),
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Tag created successfully.",
        tag,
        alreadyExists: false,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create tag error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to create tag." },
      { status: 500 }
    );
  }
}
