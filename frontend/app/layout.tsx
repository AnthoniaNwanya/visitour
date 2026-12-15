import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Agency portal | Visitour",
  description:
    "Sign in or register your travel agency to manage tours and bookings on Visitour.",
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
