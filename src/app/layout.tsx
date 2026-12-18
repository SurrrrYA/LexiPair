import type { Metadata } from "next";
import { pairs } from "@/lib/data";
import "./globals.css";
import "./clarity.css";
import "./labs.css";
import "./expanded.css";
import "./extra.css";
import "./learning.css";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://lexipair.vercel.app"),
  title: { default: "LexiPair — Beda istilah, jadi paham.", template: "%s | LexiPair" },
  description: `Kamus visual ${pairs.length} pasangan istilah teknis UI/UX, pemrograman, animasi, jaringan, dan game dev. Pelajari perbedaannya lewat contoh kode dan demo interaktif.`,
  alternates: { canonical: "/" },
  openGraph: { title: "LexiPair — Beda istilah, jadi paham.", description: `Modul belajar visual berisi ${pairs.length} pasangan istilah teknis dengan kuis, flashcard, dan playground interaktif.`, type: "website", locale: "id_ID", siteName: "LexiPair" },
  twitter: { card: "summary", title: "LexiPair — Beda istilah, jadi paham.", description: `Kamus visual dan modul belajar ${pairs.length} pasangan istilah teknis.` },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{__html:`try{document.documentElement.dataset.theme=localStorage.getItem('lexipair-theme')==='dark'?'dark':'light'}catch{document.documentElement.dataset.theme='light'}`}}/><a href="#main" className="skip-link">Lewati ke konten</a>{children}</body></html>;
}
