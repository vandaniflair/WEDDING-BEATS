
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ==========================================
// VALIDATION SCHEMA
// ==========================================

const projectSchema = z.object({
    clientId: z.string().uuid("Invalid client ID"),

    projectName: z.string().trim().min(2, "Project name is required"),

    weddingDate: z.string().datetime().nullable().optional(),

    weddingLocation: z.string().trim().max(255).nullable().optional(),

    description: z.string().trim().max(2000).nullable().optional(),

    status: z.enum([
        "PLANNING",
        "IN_PROGRESS",
        "COMPLETED",
        "CANCELLED",
    ]).optional(),
});

// ==========================================
// GET - FETCH ALL PROJECTS
// ==========================================

export async function GET() {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized. Please login." },
                { status: 401 }
            );
        }

        const projects = await prisma.project.findMany({
            where: {
                editorId: user.id,
            },
            include: {
                client: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                    },
                },
                functions: true,
                _count: {
                    select: {
                        functions: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json({
            success: true,
            total: projects.length,
            projects,
        });

    } catch (error) {
        console.error("Fetch projects error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch projects." },
            { status: 500 }
        );
    }
}

// ==========================================
// POST - CREATE NEW PROJECT
// ==========================================

export async function POST(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized. Please login." },
                { status: 401 }
            );
        }

        const body = await request.json();

        const validation = projectSchema.safeParse(body);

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

        const {
            clientId,
            projectName,
            weddingDate,
            weddingLocation,
            description,
            status,
        } = validation.data;

        // Ensure the client belongs to this editor.
        const client = await prisma.client.findFirst({
            where: {
                id: clientId,
                editorId: user.id,
            },
        });

        if (!client) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Client not found. Please select one of your own clients.",
                },
                { status: 404 }
            );
        }

        const project = await prisma.project.create({
            data: {
                editorId: user.id,
                clientId,
                projectName,
                weddingDate: weddingDate ? new Date(weddingDate) : null,
                weddingLocation: weddingLocation || null,
                description: description || null,
                status: status || "PLANNING",
            },
            include: {
                client: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                    },
                },
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Wedding project created successfully.",
                project,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Create project error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to create wedding project." },
            { status: 500 }
        );
    }
}
