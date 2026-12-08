export function SectionHeading({
  num,
  label,
  id,
  className = "",
}: {
  num: string;
  label: string;
  id?: string;
  className?: string;
}) {
  return (
    <h2
      id={id}
      className={`mb-10 flex w-fit max-w-full items-baseline gap-3 border-[3px] border-[var(--color-ink)] bg-[var(--color-yellow)] px-3 py-2 text-2xl font-black uppercase leading-none text-[var(--color-ink)] shadow-[6px_6px_0_var(--color-accent)] sm:text-4xl ${className}`}
    >
      <span className="font-mono text-sm font-bold text-[var(--color-accent)] sm:text-base">{num}</span>
      <span>{label}</span>
    </h2>
  );
}
