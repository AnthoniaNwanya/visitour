import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Log in | Visitour",
  description: "Log in to Visitour and start planning your next journey.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
