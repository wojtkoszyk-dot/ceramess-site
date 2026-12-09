"use client";

import { useState } from "react";
import { subscribeToNewsletter } from "@/app/subscribe";

type NewsletterFormProps = {
  joinLabel: string;
  placeholder: string;
  privacyLabel: string;
  successLabel: string;
  errorLabel: string;
};

export function NewsletterForm({
  joinLabel,
  placeholder,
  privacyLabel,
  successLabel,
  errorLabel,
}: NewsletterFormProps) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "");
    const privacy = data.get("privacy") === "on";

    setStatus("sending");

    try {
      const result = await subscribeToNewsletter(email, privacy);
      if (!result.ok) {
        setStatus("error");
        return;
      }
      form.reset();
      setStatus("success");
    } catch (error) {
      console.error("Newsletter signup failed in the browser", error);
      setStatus("error");
    }
  }

  return (
    <form className="mt-8" onSubmit={onSubmit}>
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
          disabled={status === "sending"}
          className="font-display inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-accent px-7 text-xs font-medium text-white transition-colors hover:bg-[#3f5f9e] disabled:cursor-wait disabled:opacity-70"
        >
          {joinLabel}
        </button>
      </div>
      <label className="mt-4 flex items-center justify-start gap-2.5 pl-[21px] text-left">
        <input
          type="checkbox"
          name="privacy"
          required
          className="size-4 shrink-0 accent-accent"
        />
        <span className="font-mulish text-sm font-light text-[#F3F1E9]/70">{privacyLabel}</span>
      </label>
      {status === "success" ? (
        <p className="font-mulish mt-3 text-left text-sm font-light text-white">{successLabel}</p>
      ) : null}
      {status === "error" ? (
        <p role="alert" className="font-mulish mt-3 text-left text-sm font-light text-[#f0c7c7]">
          {errorLabel}
        </p>
      ) : null}
    </form>
  );
}
