
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import EditorShell from "@/components/editor/EditorShell";

export const instant = false;

export default async function EditorLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await getCurrentUser();

    if (!user) {
        redirect("/login");
    }

    return (
        <EditorShell
            user={{
                fullName: user.fullName,
                email: user.email,
            }}
        >
            {children}
        </EditorShell>
    );
}
