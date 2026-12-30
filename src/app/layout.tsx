import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stigl — Das tägliche Bayern- & Alpen-Quiz",
  description:
    "7 tägliche Fragen rund um München, Oberbayern, Allgäu & die Alpen. Finde die seltenste Antwort und wandere auf echter Karte vom Bodensee bis zum Königssee.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@500;600;700&family=Roboto+Mono:wght@500;600;700&family=Roboto:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-[#008CD2]/20 selection:text-[#004B87]">
        {children}
      </body>
    </html>
  );
}
