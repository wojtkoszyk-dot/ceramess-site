import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { HeroExperience } from "@/components/HeroExperience";
import { GeometryComposition } from "@/components/GeometryComposition";
import { OfferMore } from "@/components/OfferMore";
import { ManufactoryGrid } from "@/components/ManufactoryGrid";
import { OfferTileGrid } from "@/components/OfferTileGrid";
import { ProcessSteps } from "@/components/ProcessSteps";
import { getDictionary } from "@/i18n/get-dictionary";
import { getLocale } from "@/i18n/get-locale";
import Image from "next/image";
import Link from "next/link";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getDictionary(locale);

  return {
    title: t.meta.title,
    description: t.meta.description,
  };
}

function ContactBody({ text, emphasis }: { text: string; emphasis: string }) {
  const index = text.indexOf(emphasis);
  if (index === -1) return text;

  return (
    <>
      {text.slice(0, index)}
      <span className="font-medium">{emphasis}</span>
      {text.slice(index + emphasis.length)}
    </>
  );
}

export default async function Home() {
  const locale = await getLocale();
  const t = getDictionary(locale);

  return (
    <>
      <Header locale={locale} nav={t.nav} />

      <main className="overflow-x-hidden">
        <section id="hero" className="relative min-h-[100svh]">
          <HeroExperience imageAlt={t.hero.imageAlt} />

          <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-5 pb-10 pt-20 md:px-10 md:pb-14">
            <div className="max-w-2xl">
              <p className="section-label font-mulish animate-fade-up mb-4 !font-extralight">
                {t.hero.label}
              </p>
              <h1 className="animate-fade-up-delay-1 font-display text-[2.5rem] font-bold text-dark/80 md:text-6xl lg:text-7xl">
                {t.hero.titleLine1}
                <br />
                {t.hero.titleLine2}
                <br />
                <span className="text-accent">{t.hero.titleLine3}</span>
              </h1>
              <p className="animate-fade-up-delay-2 mt-4 max-w-sm text-sm text-stone">
                {t.hero.subtitleLine1}
                <br />
                {t.hero.subtitleLine2}
              </p>
            </div>

            <div className="animate-fade-up-delay-2 mt-8 flex flex-wrap gap-2.5">
              <a href="#galeria" className="btn-accent">
                {t.hero.ctaTiles}
              </a>
              <a
                href="#kontakt"
                className="inline-flex h-11 items-center justify-center rounded-full border border-stone/35 bg-white/50 px-6 font-display text-xs font-medium text-dark backdrop-blur-sm transition-colors hover:border-accent hover:text-accent"
              >
                {t.hero.ctaWrite}
              </a>
            </div>
          </div>
        </section>

        <section id="o-nas" className="relative bg-[#F3F1E9] py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-10">
            <p className="section-label font-mulish !font-extralight">{t.about.label}</p>
            <h2 className="font-display mt-4 text-3xl font-bold text-dark md:text-5xl">
              {t.about.title}
            </h2>
            <p className="mt-4 max-w-md text-sm text-stone">
              {t.about.greeting}
              <br />
              {t.about.body}
            </p>
            <a
              href="#tworzymy"
              className="font-display mt-5 inline-flex items-center gap-1.5 text-xs text-accent transition-colors hover:text-[#3f5f9e]"
            >
              {t.about.link}
            </a>
          </div>
        </section>

        <section id="tworzymy" className="relative bg-white py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-10">
            <OfferMore
              label={t.offer.label}
              title={t.offer.title}
              body={t.offer.body}
              moreLabel={t.offer.more}
              lessLabel={t.offer.less}
              geometryLabel={t.offer.geometryLabel}
              geometryBody={t.offer.geometryBody}
              closing={<GeometryComposition imageAlt={t.offer.imageAlt} />}
            >
              <OfferTileGrid
                imageAlt={t.offer.imageAlt}
                rows={2}
                cols={4}
                shape="square"
                expandable={false}
                gapClassName="gap-[0.1875rem] [--offer-gap:0.1875rem] md:gap-1 md:[--offer-gap:0.25rem]"
                tileSources={[5, 6, 7, 8, 1, 2, 3, 4].map((n) => ({
                  src: `/offer-geometry/tile-${n}.png`,
                  alt: `${t.offer.imageAlt} ${n}`,
                }))}
              />
            </OfferMore>
            <Link href="/kreator" className="btn-accent mt-12">
              {t.offer.creator}
            </Link>
          </div>
        </section>

        <section id="proces" className="bg-white py-16 md:py-24">
          <div className="mx-auto flex max-w-7xl flex-col px-5 md:px-10">
            <p className="section-label font-mulish !font-extralight">{t.process.label}</p>
            <h2 className="font-display mt-4 text-3xl font-bold text-dark md:text-5xl">
              {t.process.title}
            </h2>
            <p className="font-mulish mt-3 max-w-2xl text-sm font-light text-stone">
              {t.process.body}
            </p>

            <ProcessSteps steps={t.process.steps} />
          </div>
        </section>

        <section id="galeria" className="relative bg-white py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-10">
            <div>
              <p className="section-label font-mulish !font-extralight">{t.gallery.label}</p>
              <h2 className="font-display mt-4 text-3xl font-bold text-dark md:text-5xl">
                {t.gallery.title}
              </h2>
              <p className="font-mulish mt-3 max-w-2xl whitespace-pre-line text-sm font-light text-stone">
                {t.gallery.body}
              </p>
            </div>

            <ManufactoryGrid
              label={t.gallery.title}
              tiles={[
                {
                  src: "/manufaktura/tile-1-clay.jpg",
                  alt: t.gallery.firstImageAlt,
                },
              ]}
            />
          </div>
        </section>

        <section id="kontakt" className="bg-dark py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 text-center md:px-10">
            <p className="section-label font-mulish justify-center !font-extralight !text-[#F3F1E9]/70 [&::before]:!bg-accent">
              {t.contact.label}
            </p>
            <h2 className="font-display mt-4 text-3xl font-bold text-white md:text-5xl">
              {t.contact.title}
            </h2>
            <p className="font-mulish mt-3 text-sm font-light text-[#F3F1E9]/70">
              <ContactBody text={t.contact.body} emphasis={t.contact.emphasis} />
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
              <a href="mailto:hello@ceramess.pl" className="btn-accent min-w-[200px]">
                hello@ceramess.pl
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-display inline-flex h-11 min-w-[200px] items-center justify-center rounded-full border border-stone/30 px-6 text-xs font-medium text-white transition-colors hover:border-accent hover:text-accent"
              >
                Instagram
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone/15 bg-[#F3F1E9] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-1.5 px-5 md:px-10">
          <Link href="/" className="flex shrink-0 items-center">
            <Image
              src="/logo-footer.png"
              alt="Ceramess"
              width={179}
              height={25}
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
