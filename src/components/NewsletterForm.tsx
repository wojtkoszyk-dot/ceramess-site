type NewsletterFormProps = {
  joinLabel: string;
  placeholder: string;
  privacyLabel: string;
  successLabel: string;
  alreadyLabel: string;
  errorLabel: string;
  notice?: "ok" | "jest" | "blad" | null;
};

export function NewsletterForm({
  joinLabel,
  placeholder,
  privacyLabel,
  successLabel,
  alreadyLabel,
  errorLabel,
  notice = null,
}: NewsletterFormProps) {
  return (
    <form className="mt-8" method="post" action="/zapisz">
      <div className="flex items-center rounded-full border border-white/25 bg-white/5 py-1 pl-5 pr-1">
        <label className="sr-only" htmlFor="newsletter-email">
          {placeholder}
        </label>
        <input
          id="newsletter-email"
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder={placeholder}
          className="h-10 min-w-0 flex-1 bg-transparent font-mulish text-sm font-light text-white outline-none placeholder:text-[#F3F1E9]/45"
        />
        <button
          type="submit"
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-[#5171b3] px-7 text-xs !font-medium !tracking-normal text-white transition-colors hover:bg-[#456099] ![font-family:var(--font-poppins),system-ui,sans-serif]"
        >
          {joinLabel}
        </button>
      </div>
      <label className="mt-4 flex items-center justify-start gap-2.5 pl-[21px] text-left">
        <input type="checkbox" name="privacy" required className="size-4 shrink-0 accent-accent" />
        <span className="font-mulish text-sm font-light text-[#F3F1E9]/70">{privacyLabel}</span>
      </label>
      {notice === "ok" ? (
        <p className="font-mulish mt-3 text-left text-sm font-light text-white">{successLabel}</p>
      ) : null}
      {notice === "jest" ? (
        <p className="font-mulish mt-3 text-left text-sm font-light text-white">{alreadyLabel}</p>
      ) : null}
      {notice === "blad" ? (
        <p role="alert" className="font-mulish mt-3 text-left text-sm font-light text-[#f0c7c7]">
          {errorLabel}
        </p>
      ) : null}
    </form>
  );
}
