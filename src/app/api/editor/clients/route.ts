
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ==========================================
// VALIDATION SCHEMA
// ==========================================

const clientSchema = z.object({
    name: z.string().trim().min(2, "Client name is required"),

    email: z.string().trim().email("Enter a valid email address"),

    phone: z.string().trim().max(30).optional().nullable(),

    notes: z.string().trim().max(1000).optional().nullable(),
});

// ==========================================
// GET - FETCH LOGGED-IN USER'S CLIENTS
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

        const clients = await prisma.client.findMany({
            where: {
                editorId: user.id,
            },
            orderBy: {
                createdAt: "desc",
            },
            include: {
                _count: {
                    select: {
                        projects: true,
                    },
                },
            },
        });

        return NextResponse.json({
            success: true,
            clients,
        });

    } catch (error) {
        console.error("Fetch clients error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch clients." },
            { status: 500 }
        );
    }
}

// ==========================================
// POST - CREATE NEW CLIENT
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

        const validation = clientSchema.safeParse(body);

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

        const { name, email, phone, notes } = validation.data;

        const normalizedEmail = email.toLowerCase();

        const existingClient = await prisma.client.findUnique({
            where: {
                editorId_email: {
                    editorId: user.id,
                    email: normalizedEmail,
                },
            },
        });

        if (existingClient) {
            return NextResponse.json(
                {
                    success: false,
                    message: "This client email already exists.",
                },
                { status: 409 }
            );
        }

        const client = await prisma.client.create({
            data: {
                editorId: user.id,
                name,
                email: normalizedEmail,
                phone: phone || null,
                notes: notes || null,
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Client created successfully.",
                client,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("Create client error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to create client." },
            { status: 500 }
        );
    }
}
