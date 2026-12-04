import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { Shell } from "@/components/shell";
import { tokensToCss } from "@/theme/tokens";
import "./globals.css";

const display = Archivo({
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const sans = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-sans",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: { default: "FORECAST", template: "%s · FORECAST" },
  description: "A daily bet on what's next. Three questions. A probability. Free play is not a wager and is not on-chain.",
  applicationName: "FORECAST",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full">
        <style dangerouslySetInnerHTML={{ __html: tokensToCss() }} />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
