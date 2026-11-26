import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Muhammad Narendra Hawari — Data Science, AI & Full-Stack Portfolio",
  description:
    "Official Portfolio of Muhammad Narendra Hawari (Bachelor of Informatics UAD, GPA 3.94/4.00). Specializing in Data Science, LLM/AI Engineering, and Full-Stack Web Development in Yogyakarta.",
  keywords: [
    "Muhammad Narendra Hawari",
    "Narendra238",
    "Data Scientist Yogyakarta",
    "Informatics UAD",
    "Laravel Developer",
    "Next.js Portfolio",
    "SmartRental Invoice AI",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased selection:bg-[#00D800] selection:text-neutral-950">
        {children}
      </body>
    </html>
  );
}
