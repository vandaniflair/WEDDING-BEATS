
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Users,
    FolderKanban,
    Clock3,
    CheckCircle2,
    CalendarDays,
    Plus,
    ArrowRight,
    Loader2,
    MapPin,
    UserRound,
} from "lucide-react";

type DashboardData = {
    statistics: {
        totalClients: number;
        totalProjects: number;
        inProgressProjects: number;
        completedProjects: number;
        upcomingWeddings: number;
    };
    upcomingWeddings: any[];
    recentProjects: any[];
    upcomingFunctions: any[];
};

const formatDate = (date: string | null) => {
    if (!date) return "Date not set";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const statusStyles: Record<string, string> = {
    PLANNING: "bg-blue-500/10 text-blue-400",
    IN_PROGRESS: "bg-yellow-500/10 text-yellow-400",
    COMPLETED: "bg-green-500/10 text-green-400",
    CANCELLED: "bg-red-500/10 text-red-400",
};

export default function EditorDashboard() {
    const [dashboard, setDashboard] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch("/api/editor/dashboard");
                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Unable to load dashboard."
                    );
                }

                setDashboard(result.dashboard);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    const stats = dashboard?.statistics;

    const statCards = [
        {
            title: "Total Clients",
            value: stats?.totalClients ?? 0,
            icon: Users,
            color: "text-blue-400",
            background: "bg-blue-500/10",
        },
        {
            title: "Total Projects",
            value: stats?.totalProjects ?? 0,
            icon: FolderKanban,
            color: "text-purple-400",
            background: "bg-purple-500/10",
        },
        {
            title: "In Progress",
            value: stats?.inProgressProjects ?? 0,
            icon: Clock3,
            color: "text-yellow-400",
            background: "bg-yellow-500/10",
        },
        {
            title: "Completed",
            value: stats?.completedProjects ?? 0,
            icon: CheckCircle2,
            color: "text-green-400",
            background: "bg-green-500/10",
        },
        {
            title: "Upcoming Weddings",
            value: stats?.upcomingWeddings ?? 0,
            icon: CalendarDays,
            color: "text-[#D9B76C]",
            background: "bg-[#D9B76C]/10",
        },
    ];

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="flex items-center gap-3 text-[#D9B76C]">
                    <Loader2 className="animate-spin" size={24} />
                    Loading dashboard...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6">
                <p className="font-semibold text-red-400">
                    Unable to load dashboard
                </p>
                <p className="mt-2 text-sm text-gray-300">{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="mt-4 rounded-lg bg-[#D9B76C] px-4 py-2 text-sm font-semibold text-black"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Welcome section */}
            <section className="flex flex-col justify-between gap-5 rounded-2xl border border-[#D9B76C]/20 bg-gradient-to-r from-[#252117] to-[#171717] p-6 md:flex-row md:items-center md:p-8">
                <div>
                    <p className="text-sm font-medium text-[#D9B76C]">
                        EDITOR WORKSPACE
                    </p>

                    <h2 className="mt-2 text-2xl font-bold md:text-3xl">
                        Welcome back!
                    </h2>

                    <p className="mt-2 max-w-xl text-sm text-gray-400">
                        Manage your wedding clients, organize projects,
                        and plan every wedding function in one place.
                    </p>
                </div>

                <Link
                    href="/editor/projects/create"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D9B76C] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#c8a654]"
                >
                    <Plus size={18} />
                    Create New Project
                </Link>
            </section>

            {/* Statistics */}
            <section>
                <div className="mb-5">
                    <h2 className="text-xl font-bold">
                        Dashboard Overview
                    </h2>
                    <p className="mt-1 text-sm text-gray-400">
                        Your wedding business at a glance.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    {statCards.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.title}
                                className="rounded-2xl border border-white/10 bg-[#1A1A1A] p-5 transition hover:border-[#D9B76C]/40"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm text-gray-400">
                                        {item.title}
                                    </p>

                                    <div className={`rounded-xl p-3 ${item.background}`}>
                                        <Icon
                                            size={20}
                                            className={item.color}
                                        />
                                    </div>
                                </div>

                                <h3 className="mt-5 text-3xl font-bold">
                                    {item.value}
                                </h3>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Recent projects and upcoming weddings */}
            <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                {/* Recent Projects */}
                <div className="rounded-2xl border border-white/10 bg-[#1A1A1A]">
                    <div className="flex items-center justify-between border-b border-white/10 p-5">
                        <div>
                            <h2 className="font-bold">Recent Projects</h2>
                            <p className="mt-1 text-xs text-gray-400">
                                Your latest wedding projects
                            </p>
                        </div>

                        <Link
                            href="/editor/projects"
                            className="flex items-center gap-1 text-sm text-[#D9B76C] hover:underline"
                        >
                            View All <ArrowRight size={15} />
                        </Link>
                    </div>

                    <div className="divide-y divide-white/10">
                        {dashboard?.recentProjects.length ? (
                            dashboard.recentProjects.map((project) => (
                                <Link
                                    key={project.id}
                                    href={`/editor/projects/${project.id}`}
                                    className="block p-5 transition hover:bg-white/[0.03]"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <h3 className="font-semibold">
                                                {project.projectName}
                                            </h3>

                                            <p className="mt-2 flex items-center gap-2 text-sm text-gray-400">
                                                <UserRound size={14} />
                                                {project.client?.name}
                                            </p>

                                            <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                                                <CalendarDays size={14} />
                                                {formatDate(project.weddingDate)}
                                            </p>
                                        </div>

                                        <span
                                            className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                                                statusStyles[project.status] ||
                                                "bg-gray-500/10 text-gray-400"
                                            }`}
                                        >
                                            {project.status.replace("_", " ")}
                                        </span>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <p className="p-6 text-sm text-gray-400">
                                No projects created yet.
                            </p>
                        )}
                    </div>
                </div>

                {/* Upcoming Weddings */}
                <div className="rounded-2xl border border-white/10 bg-[#1A1A1A]">
                    <div className="flex items-center justify-between border-b border-white/10 p-5">
                        <div>
                            <h2 className="font-bold">Upcoming Weddings</h2>
                            <p className="mt-1 text-xs text-gray-400">
                                Your next scheduled weddings
                            </p>
                        </div>

                        <CalendarDays
                            size={20}
                            className="text-[#D9B76C]"
                        />
                    </div>

                    <div className="divide-y divide-white/10">
                        {dashboard?.upcomingWeddings.length ? (
                            dashboard.upcomingWeddings.map((project) => (
                                <Link
                                    key={project.id}
                                    href={`/editor/projects/${project.id}`}
                                    className="block p-5 transition hover:bg-white/[0.03]"
                                >
                                    <h3 className="font-semibold">
                                        {project.projectName}
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-400">
                                        {project.client?.name}
                                    </p>

                                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
                                        <span className="flex items-center gap-1">
                                            <CalendarDays size={14} />
                                            {formatDate(project.weddingDate)}
                                        </span>

                                        {project.weddingLocation && (
                                            <span className="flex items-center gap-1">
                                                <MapPin size={14} />
                                                {project.weddingLocation}
                                            </span>
                                        )}
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <p className="p-6 text-sm text-gray-400">
                                No upcoming weddings scheduled.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* Upcoming functions */}
            <section className="rounded-2xl border border-white/10 bg-[#1A1A1A]">
                <div className="border-b border-white/10 p-5">
                    <h2 className="font-bold">Upcoming Wedding Functions</h2>
                    <p className="mt-1 text-xs text-gray-400">
                        Your next scheduled ceremonies and events
                    </p>
                </div>

                <div className="divide-y divide-white/10">
                    {dashboard?.upcomingFunctions.length ? (
                        dashboard.upcomingFunctions.map((item) => (
                            <Link
                                key={item.id}
                                href={`/editor/projects/${item.project.id}`}
                                className="flex flex-col justify-between gap-3 p-5 transition hover:bg-white/[0.03] sm:flex-row sm:items-center"
                            >
                                <div>
                                    <h3 className="font-semibold">
                                        {item.functionName}
                                    </h3>

                                    <p className="mt-1 text-sm text-gray-400">
                                        {item.project.projectName}
                                        {" · "}
                                        {item.project.client?.name}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 text-sm text-[#D9B76C]">
                                    <CalendarDays size={16} />
                                    {formatDate(item.functionDate)}
                                </div>
                            </Link>
                        ))
                    ) : (
                        <p className="p-6 text-sm text-gray-400">
                            No upcoming wedding functions scheduled.
                        </p>
                    )}
                </div>
            </section>
        </div>
    );
}
