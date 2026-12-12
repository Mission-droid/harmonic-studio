import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Harmonic Studio",
  description: "Clean, restore, and shape your audio in Harmonic Studio.",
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
