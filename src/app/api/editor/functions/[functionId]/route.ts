
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ==========================================
// VALIDATION SCHEMA
// ==========================================

const updateFunctionSchema = z.object({
    functionName: z.string().trim().min(2).optional(),

    functionDate: z.string().datetime().nullable().optional(),

    description: z.string().trim().max(2000).nullable().optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    { message: "Provide at least one field to update." }
);

// ==========================================
// GET - FETCH SINGLE FUNCTION
// ==========================================

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ functionId: string }> }
) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized." },
                { status: 401 }
            );
        }

        const { functionId } = await params;

        const weddingFunction = await prisma.projectFunction.findFirst({
            where: {
                id: functionId,
                project: {
                    editorId: user.id,
                },
            },
            include: {
                project: {
                    select: {
                        id: true,
                        projectName: true,
                    },
                },
            },
        });

        if (!weddingFunction) {
            return NextResponse.json(
                { success: false, message: "Wedding function not found." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            function: weddingFunction,
        });

    } catch (error) {
        console.error("Get function error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch wedding function." },
            { status: 500 }
        );
    }
}

// ==========================================
// PUT - UPDATE FUNCTION
// ==========================================

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ functionId: string }> }
) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized." },
                { status: 401 }
            );
        }

        const { functionId } = await params;
        const body = await request.json();

        const validation = updateFunctionSchema.safeParse(body);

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

        const existingFunction = await prisma.projectFunction.findFirst({
            where: {
                id: functionId,
                project: {
                    editorId: user.id,
                },
            },
        });

        if (!existingFunction) {
            return NextResponse.json(
                { success: false, message: "Wedding function not found." },
                { status: 404 }
            );
        }

        const updateData = validation.data;

        const updatedFunction = await prisma.projectFunction.update({
            where: {
                id: functionId,
            },
            data: {
                ...updateData,
                ...(updateData.functionDate !== undefined && {
                    functionDate: updateData.functionDate
                        ? new Date(updateData.functionDate)
                        : null,
                }),
            },
        });

        return NextResponse.json({
            success: true,
            message: "Wedding function updated successfully.",
            function: updatedFunction,
        });

    } catch (error) {
        console.error("Update function error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update wedding function." },
            { status: 500 }
        );
    }
}

// ==========================================
// DELETE - DELETE FUNCTION
// ==========================================

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ functionId: string }> }
) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized." },
                { status: 401 }
            );
        }

        const { functionId } = await params;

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
                { success: false, message: "Wedding function not found." },
                { status: 404 }
            );
        }

        await prisma.projectFunction.delete({
            where: {
                id: functionId,
            },
        });

        return NextResponse.json({
            success: true,
            message: "Wedding function deleted successfully.",
        });

    } catch (error) {
        console.error("Delete function error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to delete wedding function." },
            { status: 500 }
        );
    }
}
