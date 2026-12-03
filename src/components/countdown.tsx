"use client";

import { useEffect, useState } from "react";

export function Countdown({ closeAt }: { closeAt: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  if (now === null) {
    return <span>Closes {closeAt.slice(0, 16).replace("T", " ")} UTC</span>;
  }
  const remain = Date.parse(closeAt) - now;
  if (remain <= 0) return <span>Closed</span>;
  const hours = Math.floor(remain / 3_600_000);
  const minutes = Math.floor((remain % 3_600_000) / 60_000);
  const seconds = Math.floor((remain % 60_000) / 1000);
  return (
    <span>
      {hours}h {String(minutes).padStart(2, "0")}m {String(seconds).padStart(2, "0")}s left
    </span>
  );
}
