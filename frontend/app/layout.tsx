import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "AI Smart Attendance System",
  description: "Face-recognition powered attendance tracking",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-void text-text-primary min-h-screen">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
