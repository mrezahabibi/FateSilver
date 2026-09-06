interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "center" | "right";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: SectionHeadingProps) {
  return (
    <div
      className={`mb-14 flex flex-col ${
        align === "center" ? "items-center text-center" : "items-start text-right"
      }`}
    >
      <span className="heading-eyebrow">{eyebrow}</span>
      <h2 className="heading-title max-w-3xl">{title}</h2>
      {description && (
        <p className="mt-4 max-w-2xl text-sm leading-7 text-silver-400 sm:text-base">
          {description}
        </p>
      )}
      <div className="mt-6 h-px w-16 bg-silver-sheen" />
    </div>
  );
}
