import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Villa TANGKAS — Private Bali Retreat, Kuliner, Spa & Aktivitas",
  description:
    "Villa TANGKAS menghadirkan pengalaman menginap privat yang tenang di Bali lengkap dengan galeri villa, menu breakfast & dinner, sewa motor, spa, supir bandara, tour guide, ATV, arung jeram, serta snorkeling Lovina & Amed.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${cormorant.variable} ${jakarta.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-[#141310] text-[#F2ECE1] font-sans selection:bg-[#EBE4D5] selection:text-[#141310]">
        {children}
      </body>
    </html>
  );
}
