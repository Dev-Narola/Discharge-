import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Nav from "./nav";
import "./globals.css";

// SF Pro is used on Apple devices through the system font stack; Inter is the stand-in elsewhere.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Discharge",
  description: "Approval dashboard for the Discharge brands",
};

export const viewport: Viewport = { themeColor: "#0a0a0b", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="md:flex">
        <Nav />
        <main className="mx-auto w-full max-w-[1280px] px-4 pt-6 pb-32 md:px-10 md:pt-10 md:pb-12">
          {children}
        </main>
      </body>
    </html>
  );
}
