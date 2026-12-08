import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mehwar Al-Imdad | Shipment Tracking & Customs Clearance",
  description:
    "Real-time air freight tracking and Baghdad Airport customs clearance updates from Mehwar Al-Imdad.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased selection:bg-slate-900 selection:text-white">
        {children}
      </body>
    </html>
  );
}
