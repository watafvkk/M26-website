interface SectionHeadingProps {
  label: string;
  title: string;
  description?: string;
  dark?: boolean;
  slash?: boolean;
}

export function SectionHeading({
  label,
  title,
  description,
  dark = false,
  slash = true,
}: SectionHeadingProps) {
  return (
    <div className={slash ? "section-slash" : undefined}>
      <p className="section-label text-xs font-bold tracking-widest text-brand-purple uppercase">
        {label}
      </p>
      <h2
        className={`mt-2 font-display text-3xl font-bold uppercase sm:text-4xl ${
          dark ? "text-white" : "text-foreground"
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-2 max-w-lg text-sm ${
            dark ? "text-zinc-400" : "text-muted"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
