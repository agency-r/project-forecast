import { Suspense } from "react";
import { InviteView } from "@/components/invite-view";
import { LoadingBlock } from "@/components/states";

export default function Page({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Suspense fallback={<LoadingBlock label="Checking the invite…" />}>
      <Gate params={params} />
    </Suspense>
  );
}

async function Gate({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <InviteView token={token} />;
}
