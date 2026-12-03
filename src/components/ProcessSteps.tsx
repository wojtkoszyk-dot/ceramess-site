import type { Dictionary } from "@/i18n/types";

type ProcessStepsProps = {
  steps: Dictionary["process"]["steps"];
};

export function ProcessSteps({ steps }: ProcessStepsProps) {
  return (
    <ol className="mt-14 flex w-full flex-col gap-16 lg:mt-16 lg:flex-row lg:items-start lg:gap-10">
      {steps.map((step) => (
        <li key={step.num} className="text-center lg:flex-1">
          <span className="font-display block text-5xl font-bold leading-none text-accent lg:text-[3.25rem]">
            {step.num}
          </span>
          <p className="font-display mt-2 text-xl font-bold leading-none text-dark lg:text-[1.35rem]">
            {step.keyword}
          </p>
          <p className="font-mulish mx-auto mt-3 max-w-[16rem] text-sm font-light leading-snug text-stone">
            {step.desc}
          </p>
        </li>
      ))}
    </ol>
  );
}
