import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Noto_Kufi_Arabic } from "next/font/google";
import { Providers } from "./providers";
import { Nav } from "@/components/nav";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const notoKufiArabic = Noto_Kufi_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "OpenClaw - مركز القيادة",
  description: "مركز قيادة عمليات وكلاء الذكاء الاصطناعي المستقلين",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className="dark">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} ${notoKufiArabic.variable} font-sans antialiased bg-background text-foreground min-h-screen`}
      >
        <Providers>
          <Nav />
          <main className="pt-12 min-h-[calc(100vh-48px)]">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
