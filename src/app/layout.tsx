import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EasySLR Article Workspace",
  description: "Import, organize, and review systematic literature review articles."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
