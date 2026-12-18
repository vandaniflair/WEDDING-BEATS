
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ==========================================
// VALIDATION SCHEMA
// ==========================================

const functionSchema = z.object({
    functionName: z.string().trim().min(2, "Function name is required"),

    functionDate: z.string().datetime().nullable().optional(),

    description: z.string().trim().max(2000).nullable().optional(),
});

// ==========================================
// GET - FETCH PROJECT FUNCTIONS
// ==========================================

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized." },
                { status: 401 }
            );
        }

        const { id } = await params;

        const project = await prisma.project.findFirst({
            where: {
                id,
                editorId: user.id,
            },
        });

        if (!project) {
            return NextResponse.json(
                { success: false, message: "Project not found." },
                { status: 404 }
            );
        }

        const functions = await prisma.projectFunction.findMany({
            where: {
                projectId: id,
            },
            orderBy: [
                { functionDate: "asc" },
                { createdAt: "asc" },
            ],
        });

        return NextResponse.json({
            success: true,
            total: functions.length,
            functions,
        });

    } catch (error) {
        console.error("Fetch functions error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch wedding functions." },
            { status: 500 }
        );
    }
}

// ==========================================
// POST - CREATE PROJECT FUNCTION
// ==========================================

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized." },
                { status: 401 }
            );
        }

        const { id } = await params;
        const body = await request.json();

        const validation = functionSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Validation failed.",
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        // Verify project ownership.
        const project = await prisma.project.findFirst({
            where: {
                id,
                editorId: user.id,
            },
        });

        if (!project) {
            return NextResponse.json(
                { success: false, message: "Project not found." },
                { status: 404 }
            );
        }

        const { functionName, functionDate, description } = validation.data;

        const weddingFunction = await prisma.projectFunction.create({
            data: {
                projectId: id,
                functionName,
                functionDate: functionDate ? new Date(functionDate) : null,
                description: description || null,
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Wedding function created successfully.",
                function: weddingFunction,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Create function error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to create wedding function." },
            { status: 500 }
        );
    }
}
