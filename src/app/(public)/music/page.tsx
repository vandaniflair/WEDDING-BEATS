import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import MusicClient from "./MusicClient";

export default async function MusicPage() {
  // Wait for the incoming request before accessing cookies.
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?redirect=/music");
  }

  return <MusicClient />;
}