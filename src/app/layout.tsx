import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { Shell } from "@/components/shell";
import { tokensToCss } from "@/theme/tokens";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display" });
const sans = Outfit({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "Project Forecast", template: "%s · Project Forecast" },
  description:
    "Three questions a day. Call each as a probability. Points are the Brier score. Free play does not require a wallet.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} h-full antialiased`}>
      <body className="min-h-full">
        <style dangerouslySetInnerHTML={{ __html: tokensToCss() }} />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
