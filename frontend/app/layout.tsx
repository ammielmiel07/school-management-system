import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.css";
import RequestFeedback from "@/components/RequestFeedback";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  title: "POMS",
  description: "Prudencia D. Fule Memorial National High School Online Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased ${inter.variable} ${montserrat.variable}`}>
      <body className="min-h-full flex flex-col">{children}<RequestFeedback /></body>
    </html>
  );
}
