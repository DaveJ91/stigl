import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stigl — Das tägliche Bayern- & Alpen-Quiz",
  description:
    "7 tägliche Fragen rund um München, Oberbayern, Allgäu & die Alpen. Finde die seltenste Antwort und wandere auf echter Heinrich-Berann-Panoramakarte vom Bodensee bis zum Königssee.",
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
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@500;600;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Roboto+Mono:wght@500;600;700&family=Roboto:wght@400;500;700&family=UnifrakturMaguntia&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-[#2B74A8]/20 selection:text-[#153B5E]">
        {children}
      </body>
    </html>
  );
}
