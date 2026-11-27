import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Finity — Sector Stock Dashboard",
  description: "Historical stock performance across tech, finance, consumer goods, media, healthcare, telecom and energy.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
