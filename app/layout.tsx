import type { Metadata } from "next";
import "./globals.css";
import { SkipLink } from "@/components/ui/skip-link";

export const metadata: Metadata = {
  title: {
    default: "LinkVault",
    template: "%s · LinkVault",
  },
  description: "Save, organize, and share your links.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <SkipLink />
        {children}
      </body>
    </html>
  );
}
