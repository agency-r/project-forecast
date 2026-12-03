import { Suspense } from "react";
import type { Metadata } from "next";
import { ReceiptView } from "@/components/receipt-view";
import { LoadingBlock } from "@/components/states";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return {
    title: "Receipt",
    openGraph: { images: [`/api/receipts/${id}/og`] },
  };
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<LoadingBlock label="Opening the receipt…" />}>
      <Gate params={params} />
    </Suspense>
  );
}

async function Gate({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReceiptView id={id} />;
}
