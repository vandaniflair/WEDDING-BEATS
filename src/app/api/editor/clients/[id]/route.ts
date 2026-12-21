
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ==========================================
// VALIDATION SCHEMA
// ==========================================

const updateClientSchema = z.object({
    name: z.string().trim().min(2).optional(),
    email: z.string().trim().email().optional(),
    phone: z.string().trim().max(30).nullable().optional(),
    notes: z.string().trim().max(1000).nullable().optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    { message: "Provide at least one field to update." }
);

// ==========================================
// GET - FETCH SINGLE CLIENT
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

        const client = await prisma.client.findFirst({
            where: {
                id,
                editorId: user.id,
            },
            include: {
                projects: {
                    orderBy: {
                        createdAt: "desc",
                    },
                },
            },
        });

        if (!client) {
            return NextResponse.json(
                { success: false, message: "Client not found." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            client,
        });

    } catch (error) {
        console.error("Get client error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch client." },
            { status: 500 }
        );
    }
}

// ==========================================
// PUT - UPDATE CLIENT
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

        const validation = updateClientSchema.safeParse(body);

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

        const existingClient = await prisma.client.findFirst({
            where: {
                id,
                editorId: user.id,
            },
        });

        if (!existingClient) {
            return NextResponse.json(
                { success: false, message: "Client not found." },
                { status: 404 }
            );
        }

        const updateData = validation.data;

        if (updateData.email) {
            updateData.email = updateData.email.toLowerCase();

            const duplicate = await prisma.client.findFirst({
                where: {
                    editorId: user.id,
                    email: updateData.email,
                    NOT: { id },
                },
            });

            if (duplicate) {
                return NextResponse.json(
                    { success: false, message: "This email is already used by another client." },
                    { status: 409 }
                );
            }
        }

        const client = await prisma.client.update({
            where: { id },
            data: updateData,
        });

        return NextResponse.json({
            success: true,
            message: "Client updated successfully.",
            client,
        });

    } catch (error) {
        console.error("Update client error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update client." },
            { status: 500 }
        );
    }
}

// ==========================================
// DELETE - DELETE CLIENT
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

        const client = await prisma.client.findFirst({
            where: {
                id,
                editorId: user.id,
            },
            include: {
                _count: {
                    select: {
                        projects: true,
                    },
                },
            },
        });

        if (!client) {
            return NextResponse.json(
                { success: false, message: "Client not found." },
                { status: 404 }
            );
        }

        if (client._count.projects > 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This client has projects. Remove or reassign those projects before deleting the client.",
                },
                { status: 409 }
            );
        }

        await prisma.client.delete({
            where: { id },
        });

        return NextResponse.json({
            success: true,
            message: "Client deleted successfully.",
        });

    } catch (error) {
        console.error("Delete client error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to delete client." },
            { status: 500 }
        );
    }
}
