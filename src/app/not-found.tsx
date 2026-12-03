import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-5xl">That page is not on the desk.</h1>
      <Link href="/" className="mt-4 inline-flex min-h-[var(--touch)] items-center underline">
        Back to today
      </Link>
    </div>
  );
}
