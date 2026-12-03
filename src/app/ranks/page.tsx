import type { Metadata } from "next";
import { RanksView } from "@/components/ranks-view";

export const metadata: Metadata = { title: "Ranks" };

export default function Page() {
  return <RanksView />;
}
