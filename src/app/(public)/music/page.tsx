import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import MusicClient from "./MusicClient";

export default async function MusicPage() {
    const user = await getCurrentUser();

    if (!user) {
        redirect("/login?redirect=/music");
    }

    return <MusicClient />;
}