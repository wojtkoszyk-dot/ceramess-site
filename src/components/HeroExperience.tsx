type HeroExperienceProps = {
  imageAlt: string;
};

export function HeroExperience({ imageAlt }: HeroExperienceProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-x-0 top-0 z-0 h-1/2"
        role="img"
        aria-label={imageAlt}
        style={{
          backgroundImage: "url(/hero-pattern.png)",
          backgroundRepeat: "repeat",
          backgroundSize: "auto",
          backgroundPosition: "top left",
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 z-0 h-1/2"
        style={{ backgroundColor: "#8c6932" }}
        aria-hidden
      />
      <div className="paper-texture absolute inset-0 z-[1]" aria-hidden />
    </div>
  );
}
