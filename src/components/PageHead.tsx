export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="grid gap-3 pb-8 pt-10 md:pt-14">
      <h1 className="text-[clamp(1.7rem,6vw,3.75rem)]">{title}</h1>
      {children && <p className="max-w-[56ch] text-lg text-slate">{children}</p>}
    </header>
  );
}
