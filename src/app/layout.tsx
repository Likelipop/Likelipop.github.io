import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Tran Tien Dat | Data Science & AI Engineer Portfolio",
  description: "Personal Portfolio of Tran Tien Dat - Connecting Data Engineering Pipelines to Production LangGraph AI Agents. Built with Next.js, ASCII Art & Python FastAPI on Vercel.",
  keywords: ["Tran Tien Dat", "AI Engineer", "Data Engineer", "LangGraph", "PyTorch", "Databricks", "Dagster", "HCMUS", "ASCII Art Portfolio"],
  authors: [{ name: "Tran Tien Dat" }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;600;700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-cyber-bg text-gray-100 min-h-screen flex flex-col bg-grid-pattern selection:bg-cyan-500/30 selection:text-cyan-300">
        <Navbar />
        <main className="flex-1 w-full">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
