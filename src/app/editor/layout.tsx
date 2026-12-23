export const instant = false;
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getEditorSubscriptionAccess } from "@/lib/subscription";
import EditorShell from "@/components/editor/EditorShell";



export default async function EditorLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await getCurrentUser();

    if (!user) {
        redirect("/login");
    }

    // Admin always gets full Editor Panel access.
    if (user.role === "ADMIN") {
        return (
            <EditorShell
                user={{
                    fullName: user.fullName,
                    email: user.email,
                }}
                isReadOnly={false}
            >
                {children}
            </EditorShell>
        );
    }

    // Subscription checks apply only to non-admin users.
    const access = await getEditorSubscriptionAccess(user.id);

    if (!access.hasPaidAccess && !access.hasEverPaidSubscription) {
        redirect("/pricing");
    }

    return (
        <EditorShell
            user={{
                fullName: user.fullName,
                email: user.email,
            }}
            isReadOnly={access.isReadOnly}
        >
            {children}
        </EditorShell>
    );
}
