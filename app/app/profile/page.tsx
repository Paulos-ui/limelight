import type { Metadata } from "next";
import { OwnProfile } from "@/components/own-profile";

export const metadata: Metadata = { title: "Your profile" };

export default function Page() {
  return <OwnProfile />;
}
