import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header";
import { TileCreator } from "@/components/TileCreator";
import { getDictionary } from "@/i18n/get-dictionary";
import { getLocale } from "@/i18n/get-locale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getDictionary(locale);

  return {
    title: `${t.nav.creator} — Ceramess`,
    description: t.meta.description,
  };
}

export default async function KreatorPage() {
  const locale = await getLocale();
  const t = getDictionary(locale);

  return (
    <>
      <Header locale={locale} nav={t.nav} />

      <main data-page="kreator" className="min-h-[100svh] bg-white">
        <section className="mx-auto max-w-7xl px-5 pt-28 pb-11 md:px-10 lg:px-16 md:pt-32 md:pb-[4.75rem]">
          <p className="section-label font-mulish !font-extralight">{t.nav.creator}</p>
          <h1 className="font-display mt-4 text-3xl font-bold text-dark md:text-5xl">
            {t.creatorPage.title}
          </h1>
          <TileCreator
            sizeLabel={t.creatorPage.sizeLabel}
            sizeSmall={t.creatorPage.sizeSmall}
            sizeLarge={t.creatorPage.sizeLarge}
            gridSize={t.creatorPage.gridSize}
            across={t.creatorPage.across}
            down={t.creatorPage.down}
            color={t.creatorPage.color}
            design={t.creatorPage.design}
            hint={t.creatorPage.hint}
            yours={t.creatorPage.yours}
            shuffle={t.creatorPage.shuffle}
            undo={t.creatorPage.undo}
            save={t.creatorPage.save}
            clear={t.creatorPage.clear}
            pdfSize={t.creatorPage.pdfSize}
            pdfGlaze={t.creatorPage.pdfGlaze}
            pdfDown={t.creatorPage.pdfDown}
            pdfAcross={t.creatorPage.pdfAcross}
            imageAlt={t.offer.imageAlt}
          />
        </section>
      </main>

      <footer className="bg-[#F3F1E9] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-1.5 px-5 md:px-10 lg:px-16">
          <Link href="/" className="flex shrink-0 items-center">
            <Image
              src="/logo-footer.png"
              alt="Ceramess"
              width={179}
              height={25}
              unoptimized
              className="h-3.5 w-auto md:h-[1.05rem]"
            />
          </Link>
          <p className="text-xs leading-none text-stone">
            © {new Date().getFullYear()} · {t.footer.copyright}
          </p>
        </div>
      </footer>
    </>
  );
}
