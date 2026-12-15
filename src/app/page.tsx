import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { NewsletterForm } from "@/components/NewsletterForm";
import { HeroExperience } from "@/components/HeroExperience";
import { OfferMore } from "@/components/OfferMore";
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

const patrycjaWordPlace = [
  "absolute right-[8%] top-[6%] -rotate-3",
  "absolute right-[18%] top-[28%] rotate-2",
  "absolute right-[4%] top-[52%] -rotate-2",
  "absolute left-[46%] top-[40%]",
  "absolute right-[10%] top-[70%] rotate-3",
];

function HeroTitle({ line1, line2 }: { line1: string; line2: string }) {
  const spinAt = line1.indexOf("e");

  return (
    <>
      {spinAt === -1 ? (
        line1
      ) : (
        <>
          {line1.slice(0, spinAt)}
          <span className="ferwor-spin-e" style={{ transformOrigin: "50% 56.6%" }}>
            {line1[spinAt]}
          </span>
          {line1.slice(spinAt + 1)}
        </>
      )}{" "}
      {line2}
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
                <HeroTitle line1={t.hero.titleLine1} line2={t.hero.titleLine2} />
              </h1>
              <p className="animate-fade-up-delay-2 mt-4 font-mulish text-base font-light text-stone">
                {t.hero.subtitle}
              </p>
            </div>

            <div className="animate-fade-up-delay-2 mt-8 flex w-full flex-col gap-2.5">
              <Link href="/kreator" className="btn-accent w-full gap-2 !text-base !font-medium !tracking-normal !text-[#e4c9da] shadow-[0_3px_8px_-4px_rgba(30,30,30,0.28)] ![font-family:var(--font-poppins),system-ui,sans-serif]">
                {t.hero.ctaTiles}
                <svg
                  width="16"
                  height="16"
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
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-transparent bg-[#e4c9da] px-6 text-base !font-normal text-[#5171b3] shadow-[0_3px_8px_-4px_rgba(30,30,30,0.28)] transition-colors hover:bg-white ![font-family:var(--font-poppins),system-ui,sans-serif]"
              >
                {t.hero.ctaWrite}
                <svg
                  width="16"
                  height="16"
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
            <p className="section-label font-mulish !font-extralight">{t.about.label}</p>
            <h2 className="mt-4 font-poppins text-3xl !font-extrabold !tracking-normal text-dark/80 md:text-5xl">
              {t.about.title}
            </h2>
            <div className="mt-8 flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
              <div className="max-w-2xl space-y-4 text-base text-stone">
                {t.about.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <div className="grid w-full max-w-sm shrink-0 grid-cols-2 gap-2.5">
                <div
                  aria-hidden
                  className="aspect-square self-start rounded-sm bg-[#5171b3] shadow-[0_8px_20px_-8px_rgba(30,30,30,0.35)]"
                />
                <div className="relative mt-6 aspect-square self-start overflow-hidden rounded-sm shadow-[0_8px_20px_-8px_rgba(30,30,30,0.35)]">
                  <Image
                    src="/about-right.jpg"
                    alt="Patrycja na tle gór"
                    fill
                    className="scale-[1.03] object-cover object-[88%_center]"
                    sizes="190px"
                  />
                  <div className="pointer-events-none absolute inset-0 z-10 font-poppins text-[20px] leading-none font-light text-white [text-shadow:0_1px_8px_rgba(20,20,20,0.75)] sm:text-[22px]">
                    {t.about.patrycjaWords.map((word, index) => (
                      <span key={word} className={patrycjaWordPlace[index]}>
                        {word}
                      </span>
                    ))}
                  </div>
                  <Image
                    src="/about-right-person.png"
                    alt=""
                    fill
                    aria-hidden
                    className="pointer-events-none z-20 scale-[1.03] object-cover object-[88%_center]"
                    sizes="190px"
                  />
                </div>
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
              <OfferTileGrid
                imageAlt={t.offer.imageAlt}
                rows={2}
                cols={4}
                shape="square"
                expandable={false}
                rotatable
                gapClassName="gap-2.5"
                tileSources={[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
                  src: `/offer-geometry/creator/tile-${n}.jpg`,
                  alt: `${t.offer.imageAlt} ${n}`,
                }))}
              />
            </OfferMore>
            <Link href="/kreator" className="btn-accent mt-12 gap-2">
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

        <section id="kontakt" className="bg-dark py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 text-center md:px-10 lg:px-16 md:text-left">
            <p className="section-label font-mulish !flex w-full !justify-start !font-extralight !text-[#F3F1E9]/70">
              {t.contact.label}
            </p>
            <div className="mt-4 md:mt-10 md:grid md:grid-cols-2 md:items-start md:gap-x-16">
              <div>
                <h2 className="font-display text-left text-3xl font-bold !tracking-[0.025em] text-white md:text-5xl">
                  <ContactTitle title={t.contact.title} />
                </h2>
                <p className="font-mulish mt-3 text-left text-sm font-light text-[#F3F1E9]/70">
                  <ContactBody text={t.contact.body} emphasis={t.contact.emphasis} />
                </p>
                <div className="mt-8 flex flex-col gap-2.5 md:items-start">
                  <a href="mailto:kontakt@ceramess.com" className="btn-accent w-full gap-2 !text-sm !tracking-[0.06em] md:w-auto md:min-w-[200px]">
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
                    className="font-display inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-stone/30 px-6 !text-sm font-medium !tracking-[0.06em] text-white transition-colors hover:border-accent hover:text-accent md:w-auto md:min-w-[200px]"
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
                <h3 className="font-display text-left text-base !font-semibold !tracking-[0.025em] text-white md:text-2xl">
                  <span className="md:hidden">{t.contact.newsletterMobile}</span>
                  <span className="hidden md:inline">{t.contact.newsletter}</span>
                </h3>
                <p className="font-mulish mt-3 text-left text-sm font-light text-[#F3F1E9]/70">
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
