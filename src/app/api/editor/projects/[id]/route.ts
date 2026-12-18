
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ==========================================
// VALIDATION SCHEMA
// ==========================================

const updateProjectSchema = z.object({
    clientId: z.string().uuid().optional(),

    projectName: z.string().trim().min(2).optional(),

    weddingDate: z.string().datetime().nullable().optional(),

    weddingLocation: z.string().trim().max(255).nullable().optional(),

    description: z.string().trim().max(2000).nullable().optional(),

    status: z.enum([
        "PLANNING",
        "IN_PROGRESS",
        "COMPLETED",
        "CANCELLED",
    ]).optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    { message: "Provide at least one field to update." }
);

// ==========================================
// GET - FETCH SINGLE PROJECT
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
            include: {
                client: true,
                functions: {
                    orderBy: {
                        functionDate: "asc",
                    },
                },
            },
        });

        if (!project) {
            return NextResponse.json(
                { success: false, message: "Project not found." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            project,
        });

    } catch (error) {
        console.error("Get project error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch project." },
            { status: 500 }
        );
    }
}

// ==========================================
// PUT - UPDATE PROJECT
// ==========================================

export async function PUT(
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

        const validation = updateProjectSchema.safeParse(body);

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

        const existingProject = await prisma.project.findFirst({
            where: {
                id,
                editorId: user.id,
            },
        });

        if (!existingProject) {
            return NextResponse.json(
                { success: false, message: "Project not found." },
                { status: 404 }
            );
        }

        const updateData = validation.data;

        // If clientId changes, ensure it belongs to this editor.
        if (updateData.clientId) {
            const client = await prisma.client.findFirst({
                where: {
                    id: updateData.clientId,
                    editorId: user.id,
                },
            });

            if (!client) {
                return NextResponse.json(
                    { success: false, message: "Selected client not found." },
                    { status: 404 }
                );
            }
        }

        const project = await prisma.project.update({
            where: {
                id,
            },
            data: {
                ...updateData,
                ...(updateData.weddingDate !== undefined && {
                    weddingDate: updateData.weddingDate
                        ? new Date(updateData.weddingDate)
                        : null,
                }),
            },
            include: {
                client: true,
                functions: true,
            },
        });

        return NextResponse.json({
            success: true,
            message: "Project updated successfully.",
            project,
        });

    } catch (error) {
        console.error("Update project error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update project." },
            { status: 500 }
        );
    }
}

// ==========================================
// DELETE - DELETE PROJECT
// ==========================================

export async function DELETE(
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

        await prisma.project.delete({
            where: {
                id,
            },
        });

        return NextResponse.json({
            success: true,
            message: "Project deleted successfully.",
        });

    } catch (error) {
        console.error("Delete project error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to delete project." },
            { status: 500 }
        );
    }
}
