type HeroExperienceProps = {
  imageAlt: string;
};

export function HeroExperience({ imageAlt }: HeroExperienceProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
<<<<<<< Updated upstream
      {/* Pas pod menu — ten sam kolor, żeby nie było „uciętego” wzoru */}
=======
>>>>>>> Stashed changes
      <div
        className="absolute inset-x-0 top-0 z-0 h-12 bg-[#F3F1E9] md:h-14"
        aria-hidden
      />
<<<<<<< Updated upstream
      {/* Wzór od lewego górnego rogu pod menu: pełne kafle, skala do wysokości pasa */}
=======
>>>>>>> Stashed changes
      <div
        className="absolute left-0 top-12 z-0 w-full md:top-14 h-[calc(50%-3rem)] md:h-[calc(50%-3.5rem)]"
        role="img"
        aria-label={imageAlt}
        style={{
<<<<<<< Updated upstream
          backgroundImage: "url(/hero-pattern.png?v=left3)",
          backgroundRepeat: "repeat-x",
          backgroundSize: "auto 200%",
=======
          backgroundImage: "url(/hero-pattern.png)",
          backgroundRepeat: "repeat-x",
          backgroundSize: "auto 100%",
>>>>>>> Stashed changes
          backgroundPosition: "left top",
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 z-0 h-1/2"
        style={{ backgroundColor: "#63564F" }}
        aria-hidden
      />
    </div>
  );
}
