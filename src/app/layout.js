import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/AppShell";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

export const metadata = {
  title: "Muka Coffee POS",
  description: "Modern POS System for Muka Coffee",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${playfair.variable} font-sans antialiased bg-[#f8f9fa] dark:bg-[#121212] text-gray-900 dark:text-gray-100 transition-colors duration-300 min-h-screen flex`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
