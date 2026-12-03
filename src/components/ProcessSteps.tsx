import type { Dictionary } from "@/i18n/types";

type ProcessStepsProps = {
  steps: Dictionary["process"]["steps"];
};

export function ProcessSteps({ steps }: ProcessStepsProps) {
  return (
    <ol className="mt-12 flex w-full flex-col gap-10 lg:flex-row lg:items-start lg:gap-8">
      {steps.map((step) => (
        <li key={step.num} className="text-center lg:flex-1">
          <span className="font-display block text-3xl font-bold leading-none text-accent md:text-[2.25rem]">
            {step.num}
          </span>
          <p className="font-display mt-0.5 text-[0.845rem] font-bold leading-none text-dark md:text-[1.024rem]">
            {step.keyword}
          </p>
          <p className="font-mulish mx-auto mt-2 max-w-[16rem] text-sm font-light leading-snug text-stone">
            {step.desc}
          </p>
        </li>
      ))}
    </ol>
  );
}
