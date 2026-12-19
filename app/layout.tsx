
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fakroun UI — Build Beautiful Interfaces",
  description:
    "Beautifully designed components that you can copy, customize, and own. Build your next great project with Fakroun UI.",
  applicationName: "Fakroun UI",
  keywords: [
    "Fakroun UI",
    "React components",
    "UI library",
    "Next.js",
    "Tailwind CSS",
    "Developer tools",
  ], 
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
