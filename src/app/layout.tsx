import type { Metadata } from "next";
import { Mulish, Unbounded } from "next/font/google";
import { CreatorTransition } from "@/components/CreatorTransition";
import { getLocale } from "@/i18n/get-locale";
import "./globals.css";

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin", "latin-ext"],
  weight: ["200", "500", "600", "700"],
});

const mulish = Mulish({
  variable: "--font-mulish",
  subsets: ["latin", "latin-ext"],
  weight: ["200", "300", "500", "700"],
});

export const metadata: Metadata = {
  title: "Ceramess - ręcznie tworzone kafle",
  description:
    "Jeśli Twój wybór to więcej niż kafle, sprawdź nas. Twoja przestrzeń. Twoje zasady. Twój design.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html lang={locale} className={`${unbounded.variable} ${mulish.variable}`}>
      <body className="font-body antialiased">
        <CreatorTransition />
        {children}
      </body>
    </html>
  );
}
