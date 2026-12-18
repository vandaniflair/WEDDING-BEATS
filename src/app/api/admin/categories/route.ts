
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  parentId: z.string().uuid().nullable().optional(),
  description: z.string().trim().max(500).optional(),
});

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// GET: List categories with their children
export async function GET() {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const categories = await prisma.category.findMany({
      where: { parentId: null },
      include: {
        children: {
          orderBy: { name: "asc" },
        },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ success: true, categories });
  } catch (error) {
    console.error("Get categories error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load categories." },
      { status: 500 }
    );
  }
}

// POST: Create main or child category
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const validation = categorySchema.safeParse(await request.json());

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check the category details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, parentId, description } = validation.data;

    if (parentId) {
      const parent = await prisma.category.findUnique({
        where: { id: parentId },
      });

      if (!parent || parent.parentId !== null || !parent.isActive) {
        return NextResponse.json(
          { success: false, message: "Please select a valid main category." },
          { status: 400 }
        );
      }
    }

    const existing = await prisma.category.findFirst({
      where: {
        name: { equals: name, mode: "insensitive" },
        parentId: parentId ?? null,
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          success: true,
          message: "This category already exists.",
          category: existing,
          alreadyExists: true,
        },
        { status: 200 }
      );
    }

    const baseSlug = makeSlug(name);
    const slug = parentId
      ? `${baseSlug}-${parentId.slice(0, 8)}`
      : baseSlug;

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        parentId: parentId ?? null,
        description: description || null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Category created successfully.",
        category,
        alreadyExists: false,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create category error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to create category." },
      { status: 500 }
    );
  }
}
