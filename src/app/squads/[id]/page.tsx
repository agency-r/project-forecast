import { Suspense } from "react";
import { SquadDetail } from "@/components/squad-detail";
import { LoadingBlock } from "@/components/states";

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingBlock label="Opening the squad…" />}>
      <Gate params={params} />
    </Suspense>
  );
}

async function Gate({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SquadDetail id={id} />;
}
