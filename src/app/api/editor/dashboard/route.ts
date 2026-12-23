
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
    await connection();
    try {
        // 1. Check logged-in user
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Unauthorized. Please log in.",
                },
                { status: 401 }
            );
        }

        const now = new Date();

        // Upcoming weddings: today or a future date
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // 2. Fetch dashboard statistics
        const [
            totalClients,
            totalProjects,
            inProgressProjects,
            completedProjects,
            upcomingWeddings,
            recentProjects,
            upcomingFunctions,
        ] = await Promise.all([

            // Total clients
            prisma.client.count({
                where: {
                    editorId: user.id,
                },
            }),

            // Total wedding projects
            prisma.project.count({
                where: {
                    editorId: user.id,
                },
            }),

            // Projects currently in progress
            prisma.project.count({
                where: {
                    editorId: user.id,
                    status: "IN_PROGRESS",
                },
            }),

            // Completed projects
            prisma.project.count({
                where: {
                    editorId: user.id,
                    status: "COMPLETED",
                },
            }),

            // Upcoming weddings
            prisma.project.findMany({
                where: {
                    editorId: user.id,
                    weddingDate: {
                        gte: today,
                    },
                    status: {
                        not: "CANCELLED",
                    },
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
                    _count: {
                        select: {
                            functions: true,
                        },
                    },
                },
                orderBy: {
                    weddingDate: "asc",
                },
                take: 5,
            }),

            // Recent projects
            prisma.project.findMany({
                where: {
                    editorId: user.id,
                },
                include: {
                    client: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                    _count: {
                        select: {
                            functions: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: "desc",
                },
                take: 5,
            }),

            // Upcoming wedding functions
            prisma.projectFunction.findMany({
                where: {
                    project: {
                        editorId: user.id,
                        status: {
                            not: "CANCELLED",
                        },
                    },
                    functionDate: {
                        gte: now,
                    },
                },
                include: {
                    project: {
                        select: {
                            id: true,
                            projectName: true,
                            weddingDate: true,
                            client: {
                                select: {
                                    id: true,
                                    name: true,
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    functionDate: "asc",
                },
                take: 5,
            }),
        ]);

        // 3. Return dashboard response
        return NextResponse.json({
            success: true,
            dashboard: {
                statistics: {
                    totalClients,
                    totalProjects,
                    inProgressProjects,
                    completedProjects,
                    upcomingWeddings: upcomingWeddings.length,
                },

                upcomingWeddings,
                recentProjects,
                upcomingFunctions,
            },
        });

    } catch (error) {
        console.error("Editor dashboard API error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Something went wrong while fetching dashboard data.",
            },
            { status: 500 }
        );
    }
}
