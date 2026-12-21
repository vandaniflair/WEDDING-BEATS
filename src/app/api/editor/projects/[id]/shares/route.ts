
import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
    params: Promise<{ id: string }>;
};

const createShareSchema = z.object({
    expiresAt: z.string().datetime().nullable().optional(),
});

// GET: Fetch existing sharing links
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

        const { id } = await params;

        const project = await prisma.project.findFirst({
            where: {
                id,
                editorId: user.id,
            },
            select: {
                id: true,
                projectName: true,
            },
        });

        if (!project) {
            return NextResponse.json(
                { success: false, message: "Project not found" },
                { status: 404 }
            );
        }

        const shares = await prisma.projectShare.findMany({
            where: { projectId: id },
            orderBy: { createdAt: "desc" },
        });

        const baseUrl = (
            process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin
        ).replace(/\/$/, "");

        return NextResponse.json({
            success: true,
            project,
            shares: shares.map((share) => ({
                ...share,
                shareUrl: `${baseUrl}/shared/${share.token}`,
            })),
        });

    } catch (error) {
        console.error("Get project shares error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch sharing links",
            },
            { status: 500 }
        );
    }
}

// POST: Generate a new sharing link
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

        const { id } = await params;

        // Check project ownership
        const project = await prisma.project.findFirst({
            where: {
                id,
                editorId: user.id,
            },
            select: { id: true },
        });

        if (!project) {
            return NextResponse.json(
                { success: false, message: "Project not found" },
                { status: 404 }
            );
        }

        // Validate request body
        const body = await request.json();

        const validation = createShareSchema.safeParse(body);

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

        // Calculate and validate expiry date
        const expiresAt = validation.data.expiresAt
            ? new Date(validation.data.expiresAt)
            : null;

        if (
            expiresAt &&
            (!Number.isFinite(expiresAt.getTime()) ||
                expiresAt.getTime() <= Date.now())
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Please provide a valid future expiry date.",
                },
                { status: 400 }
            );
        }

        // Generate secure token
        const token = randomBytes(32).toString("hex");

        // Create sharing link
        const share = await prisma.projectShare.create({
            data: {
                projectId: id,
                token,
                expiresAt,
            },
        });

        const baseUrl = (
            process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin
        ).replace(/\/$/, "");

        return NextResponse.json(
            {
                success: true,
                message: "Sharing link created successfully",
                share: {
                    ...share,
                    shareUrl: `${baseUrl}/shared/${share.token}`,
                },
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Create project share error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to create sharing link",
            },
            { status: 500 }
        );
    }
}
