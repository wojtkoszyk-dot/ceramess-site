import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { NewsletterForm } from "@/components/NewsletterForm";
import { HeroExperience } from "@/components/HeroExperience";
import { OfferMore } from "@/components/OfferMore";
import { OfferFormTiles, OfferTileComposition } from "@/components/OfferFormTiles";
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

function ContactTitle({ title }: { title: string }) {
  const breakAt = title.indexOf("\n");
  if (breakAt === -1) return title;

  return (
    <>
      {title.slice(0, breakAt)} <br className="hidden md:block" />
      {title.slice(breakAt + 1)}
    </>
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ zapis?: string | string[] }>;
}) {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const params = await searchParams;
  const zapis = Array.isArray(params.zapis) ? params.zapis[0] : params.zapis;
  const notice = zapis === "ok" || zapis === "blad" || zapis === "jest" ? zapis : null;

  return (
    <>
      <Header locale={locale} nav={t.nav} />

      <main data-page="home" className="overflow-x-hidden bg-white">
        <section id="hero" className="relative min-h-[calc(100svh+3rem)] bg-white">
          <HeroExperience imageAlt={t.hero.imageAlt} />

          <div className="relative z-10 mx-auto flex min-h-[calc(100svh+3rem)] max-w-7xl flex-col justify-end px-5 pb-16 pt-20 md:px-10 md:pb-20 lg:px-16">
            <div className="max-w-2xl">
              <p className="section-label font-mulish animate-fade-up mb-4 !font-light">
                {t.hero.label}
              </p>
              <h1 className="animate-fade-up-delay-1 font-poppins text-[2.25rem] !font-extrabold !tracking-normal text-dark/80 md:text-6xl lg:text-7xl">
                {t.hero.titleLine1} {t.hero.titleLine2}
              </h1>
              <p className="animate-fade-up-delay-2 mt-4 font-mulish text-base font-light text-stone">
                {t.hero.subtitle}
              </p>
            </div>

            <div className="animate-fade-up-delay-2 mt-8 flex w-full flex-col gap-2.5 md:items-start">
              <Link href="/kreator" className="btn-accent w-full gap-2 !text-sm !font-medium !tracking-normal shadow-[0_3px_8px_-4px_rgba(30,30,30,0.28)] ![font-family:var(--font-poppins),system-ui,sans-serif] md:w-auto md:min-w-[200px]">
                {t.hero.ctaTiles}
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden
                  className="shrink-0"
                >
                  <path
                    d="M2.25 9.75L9.75 2.25M9.75 2.25H4.75M9.75 2.25V7.25"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="square"
                  />
                </svg>
              </Link>
              <a
                href="#kontakt"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-transparent bg-[#e4c9da] px-6 !text-sm !font-normal text-[#5171b3] shadow-[0_3px_8px_-4px_rgba(30,30,30,0.28)] transition-colors hover:bg-white ![font-family:var(--font-poppins),system-ui,sans-serif] md:w-auto md:min-w-[200px]"
              >
                {t.hero.ctaWrite}
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 12 12"
                  fill="none"
                  aria-hidden
                  className="shrink-0"
                >
                  <path
                    d="M2.25 9.75L9.75 2.25M9.75 2.25H4.75M9.75 2.25V7.25"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="square"
                  />
                </svg>
              </a>
            </div>
          </div>
        </section>

        <section id="o-nas" className="relative -mt-px bg-white pb-16 pt-0 md:pb-24">
          <div className="mx-auto max-w-7xl px-5 md:px-10 lg:px-16">
            <p className="section-label font-mulish !font-light">{t.about.label}</p>
            <h2 className="mt-4 font-poppins text-3xl !font-extrabold !tracking-normal text-dark/80 md:text-5xl">
              {t.about.title}
            </h2>
            <div className="mt-8 flex flex-col lg:flex-row lg:items-center lg:gap-12">
              <div className="min-w-0 max-w-2xl text-base text-stone lg:flex-[1.15]">
                <p>{t.about.paragraphs[0]}</p>
                <Image
                  src="/about-ania-pati-2.png"
                  alt="Ania i Pati."
                  width={1404}
                  height={536}
                  className="my-10 h-auto w-full md:hidden"
                />
                {t.about.paragraphs.slice(1).map((paragraph, index, rest) => (
                  <p
                    key={paragraph}
                    className={
                      index === rest.length - 1
                        ? "mt-4 font-poppins text-[18px] font-bold text-[#5171b3]"
                        : "mt-4"
                    }
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
              <div className="mt-10 hidden min-w-0 md:block lg:mt-0 lg:flex-1">
                <Image
                  src="/about-ania-pati-2.png"
                  alt="Ania i Pati."
                  width={1404}
                  height={536}
                  className="h-auto w-full"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="tworzymy" className="relative bg-white py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-10 lg:px-16">
            <OfferMore
              label={t.offer.label}
              title={t.offer.title}
              body={t.offer.body}
              bodyMobileHidden={t.offer.bodyMobileHidden}
              bodyAccent={t.offer.bodyAccent}
              formsNote={t.offer.formsNote}
              uses={t.offer.uses}
              geometryBody={t.offer.geometryBody}
            >
              <div className="flex flex-col gap-8">
                <figure className="flex w-full items-center gap-10">
                  <figcaption className="w-[7.5rem] shrink-0">
                    <span className="flex h-10 w-full cursor-default select-none items-center justify-center rounded-full border border-[#5171b3] font-poppins text-sm font-light text-[#5171b3]">
                      {t.offer.formsBase}
                    </span>
                  </figcaption>
                  <OfferFormTiles />
                </figure>
                <figure className="flex w-full items-center gap-10">
                  <figcaption className="w-[7.5rem] shrink-0">
                    <span className="flex h-10 w-full cursor-default select-none items-center justify-center rounded-full border border-[#5171b3] font-poppins text-sm font-light text-[#5171b3]">
                      {t.offer.formsInverse}
                    </span>
                  </figcaption>
                  <OfferFormTiles variant="inverse" />
                </figure>
                <figure className="flex w-full items-center gap-10">
                  <figcaption className="w-[7.5rem] shrink-0">
                    <span className="flex h-10 w-full cursor-default select-none items-center justify-center rounded-full border border-[#5171b3] font-poppins text-sm font-light text-[#5171b3]">
                      {t.offer.formsComplement}
                    </span>
                  </figcaption>
                  <OfferFormTiles variant="complement" />
                </figure>
                <OfferTileComposition />
              </div>
            </OfferMore>
            <Link href="/kreator" className="btn-accent mt-12 w-full gap-2 !text-sm !font-medium !tracking-normal ![font-family:var(--font-poppins),system-ui,sans-serif] md:w-[200px]">
              {t.offer.creator}
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden
                className="shrink-0"
              >
                <path
                  d="M2.25 9.75L9.75 2.25M9.75 2.25H4.75M9.75 2.25V7.25"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="square"
                />
              </svg>
            </Link>
          </div>
        </section>

        <section id="proces" className="bg-white py-16 md:py-24">
          <div className="mx-auto flex max-w-7xl flex-col px-5 md:px-10 lg:px-16">
            <p className="section-label font-mulish !font-light">{t.process.label}</p>
            <h2 className="mt-4 font-poppins text-3xl !font-extrabold !tracking-normal text-dark/80 md:text-5xl">
              {t.process.title}
            </h2>

            <ProcessSteps steps={t.process.steps} />
          </div>
        </section>

        <section id="kontakt" className="bg-dark py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 text-center md:px-10 lg:px-16 md:text-left">
            <p className="section-label font-mulish !flex w-full !justify-start !font-light !text-[#F3F1E9]/70">
              {t.contact.label}
            </p>
            <div className="mt-4 md:mt-10 md:grid md:grid-cols-2 md:items-start md:gap-x-16">
              <div>
                <h2 className="font-poppins text-left text-3xl !font-extrabold !tracking-normal text-white md:text-5xl">
                  <ContactTitle title={t.contact.title} />
                </h2>
                <p className="font-mulish mt-3 text-left text-base font-light text-[#F3F1E9]/70">
                  {t.contact.body}
                </p>
                <div className="mt-8 flex flex-col gap-2.5 md:items-start">
                  <a href="mailto:kontakt@ceramess.com" className="btn-accent w-full gap-2 !text-sm !font-medium !tracking-normal ![font-family:var(--font-poppins),system-ui,sans-serif] md:w-auto md:min-w-[200px]">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden
                      className="shrink-0"
                    >
                      <rect
                        x="3.5"
                        y="5.5"
                        width="17"
                        height="13"
                        rx="2"
                        stroke="currentColor"
                        strokeWidth="1.75"
                      />
                      <path
                        d="M4 7.5 12 13l8-5.5"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {t.nav.contact}
                  </a>
                  <a
                    href="https://www.instagram.com/cera_mess/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#e4c9da] px-6 !text-sm !font-medium !tracking-normal text-[#5171b3] transition-colors hover:bg-white ![font-family:var(--font-poppins),system-ui,sans-serif] md:w-auto md:min-w-[200px]"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden
                      className="shrink-0"
                    >
                      <rect
                        x="3.5"
                        y="3.5"
                        width="17"
                        height="17"
                        rx="5"
                        stroke="currentColor"
                        strokeWidth="1.75"
                      />
                      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.75" />
                      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
                    </svg>
                    Instagram
                  </a>
                </div>
              </div>

              <div className="mt-16 md:mt-0">
                <h3 className="font-poppins text-left text-base !font-medium !tracking-normal text-white md:text-2xl">
                  <span className="md:hidden">{t.contact.newsletterMobile}</span>
                  <span className="hidden md:inline">{t.contact.newsletter}</span>
                </h3>
                <p className="font-mulish mt-3 text-left text-base font-light text-[#F3F1E9]/70">
                  {t.contact.newsletterBody}
                </p>
                <NewsletterForm
                  joinLabel={t.contact.newsletterJoin}
                  placeholder={t.contact.newsletterEmail}
                  privacyLabel={t.contact.newsletterPrivacy}
                  successLabel={t.contact.newsletterSuccess}
                  alreadyLabel={t.contact.newsletterAlready}
                  errorLabel={t.contact.newsletterError}
                  notice={notice}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#5171b3] pt-6 pb-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-3 px-5 md:px-10 lg:px-16">
          <Link href="/" className="flex shrink-0 items-center">
            <Image
              src="/logo-ferwor.png"
              alt="ferwor"
              width={466}
              height={121}
              className="h-[16px] w-auto md:h-[19px]"
            />
          </Link>
          <p className="text-xs leading-none text-[#eee4ea]">
            © {new Date().getFullYear()} · {t.footer.copyright}
          </p>
        </div>
      </footer>
    </>
  );
}
