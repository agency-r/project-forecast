import type { Metadata } from "next";
import { SquadsView } from "@/components/squads-view";

export const metadata: Metadata = { title: "Squads" };

export default function Page() {
  return <SquadsView />;
}
