
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    Users,
    FolderKanban,
    Settings,
    Menu,
    X,
    LogOut,
    Music2,
    CalendarDays,
    Eye,
} from "lucide-react";

type EditorShellProps = {
    children: React.ReactNode;
    isReadOnly: boolean;
    user: {
        fullName: string;
        email: string;
    };
};

const navigation = [
    {
        name: "Dashboard",
        href: "/editor",
        icon: LayoutDashboard,
    },
    {
        name: "Clients",
        href: "/editor/clients",
        icon: Users,
    },
    {
        name: "Projects",
        href: "/editor/projects",
        icon: FolderKanban,
    },
    {
        name: "Settings",
        href: "/editor/settings",
        icon: Settings,
    },
];

export default function EditorShell({
    children,
    user,
    isReadOnly,
}: EditorShellProps) {
    const pathname = usePathname();
    const router = useRouter();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const handleLogout = async () => {
        try {
            setLoggingOut(true);

            const response = await fetch("/api/auth/logout", {
                method: "POST",
            });

            if (!response.ok) {
                throw new Error("Logout failed");
            }

            localStorage.removeItem("weddingbeats_user");
            sessionStorage.removeItem("weddingbeats_user");

            router.push("/login");
            router.refresh();
        } catch (error) {
            console.error("Logout error:", error);
            setLoggingOut(false);
        }
    };

    const isActive = (href: string) => {
        if (href === "/editor") {
            return pathname === "/editor";
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const sidebar = (
        <div className="flex h-full flex-col bg-[#171717] text-white">
            <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
                <Link
                    href="/editor"
                    className="flex items-center gap-3"
                    onClick={() => setMobileMenuOpen(false)}
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9B76C] text-black">
                        <Music2 size={22} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold tracking-wide">
                            WEDDINGBEATS
                        </h2>
                        <p className="text-xs text-gray-400">
                            Editor Workspace
                        </p>
                    </div>
                </Link>

                <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="lg:hidden"
                    aria-label="Close menu"
                >
                    <X size={22} />
                </button>
            </div>

            <div className="px-4 py-6">
                <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
                    Workspace
                </p>

                <nav className="space-y-2">
                    {navigation.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                                    active
                                        ? "bg-[#D9B76C] text-black"
                                        : "text-gray-300 hover:bg-white/10 hover:text-white"
                                }`}
                            >
                                <Icon size={19} />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="mt-auto border-t border-white/10 p-4">
                <div className="mb-4 flex items-center gap-3 rounded-xl bg-white/5 p-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D9B76C] font-bold text-black">
                        {user.fullName.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                            {user.fullName}
                        </p>
                        <p className="truncate text-xs text-gray-400">
                            {user.email}
                        </p>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-300 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                >
                    <LogOut size={18} />
                    {loggingOut ? "Logging out..." : "Logout"}
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#101010] text-white">
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
                {sidebar}
            </aside>

            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <button
                        className="absolute inset-0 bg-black/70"
                        onClick={() => setMobileMenuOpen(false)}
                        aria-label="Close navigation"
                    />
                    <aside className="absolute inset-y-0 left-0 w-72">
                        {sidebar}
                    </aside>
                </div>
            )}

            <div className="min-h-screen lg:pl-64">
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/10 bg-[#171717]/95 px-5 backdrop-blur-md md:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setMobileMenuOpen(true)}
                            className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
                            aria-label="Open navigation"
                        >
                            <Menu size={22} />
                        </button>

                        <div>
                            <h1 className="text-lg font-semibold">
                                Editor Workspace
                            </h1>
                            <p className="hidden text-xs text-gray-400 sm:block">
                                Manage your wedding projects and clients
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                        {isReadOnly ? (
                            <span className="flex items-center gap-2 rounded-full border border-yellow-500/30 bg-yellow-500/10 px-3 py-2 text-yellow-400">
                                <Eye size={16} />
                                Read-only
                            </span>
                        ) : (
                            <span className="hidden items-center gap-2 text-[#D9B76C] sm:flex">
                                <CalendarDays size={17} />
                                Wedding Project Management
                            </span>
                        )}
                    </div>
                </header>

                <main className="p-5 md:p-8">
                    {isReadOnly && (
                        <div className="mb-6 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4">
                            <h3 className="font-semibold text-yellow-400">
                                Read-only access
                            </h3>
                            <p className="mt-1 text-sm text-gray-300">
                                Your paid subscription has expired. You can
                                view your existing projects, clients and music,
                                but cannot create or modify content. Renew
                                your subscription to restore full access.
                            </p>
                            <Link
                                href="/pricing"
                                className="mt-3 inline-block text-sm font-semibold text-[#D9B76C] hover:underline"
                            >
                                View subscription plans →
                            </Link>
                        </div>
                    )}

                    {children}
                </main>
            </div>
        </div>
    );
}
