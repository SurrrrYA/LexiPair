import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "LexiPair — Beda istilah, jadi paham.", template: "%s | LexiPair" },
  description: "Kamus visual 50 pasangan istilah teknis UI/UX, pemrograman, animasi, dan game dev. Pelajari perbedaannya lewat contoh kode dan demo interaktif.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{__html:`try{document.documentElement.dataset.theme=localStorage.getItem('lexipair-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch{}`}}/><a href="#main" className="skip-link">Lewati ke konten</a>{children}</body></html>;
}
