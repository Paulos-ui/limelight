import type { Metadata } from "next";
import { Shelf } from "@/components/shelf";

export const metadata: Metadata = { title: "Films to save" };

export default function Page() {
  return <Shelf />;
}
