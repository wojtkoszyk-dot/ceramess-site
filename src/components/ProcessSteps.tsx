import type { Dictionary } from "@/i18n/types";

type ProcessStepsProps = {
  steps: Dictionary["process"]["steps"];
};

export function ProcessSteps({ steps }: ProcessStepsProps) {
  return (
    <ol className="mt-14 flex w-full flex-col gap-20 lg:mt-16 lg:flex-row lg:items-start lg:gap-14">
      {steps.map((step) => (
        <li key={step.num} className="text-center lg:min-w-0 lg:flex-1 lg:basis-0">
          <span className="font-display block text-5xl font-bold leading-none text-accent lg:text-[3.25rem]">
            {step.num}
          </span>
          <p className="font-display mt-2 text-xl font-bold leading-none text-dark lg:text-[1.35rem]">
            {step.keyword}
          </p>
          <p className="font-mulish mx-auto mt-3 w-full max-w-[16rem] whitespace-pre-line text-sm font-light leading-snug text-stone">
            {step.desc}
          </p>
        </li>
      ))}
    </ol>
  );
}
