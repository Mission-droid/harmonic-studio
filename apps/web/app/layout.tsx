import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Harmonic Studio",
  description: "A focused workspace for cleaning and restoring audio.",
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
