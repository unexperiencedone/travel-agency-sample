export type PipForm = "plane" | "boat" | "car" | "train";

/** Pip, the folded-paper guide. Original artwork: flat facets suggest creases. */
export function Pip({ form = "plane", className = "size-10" }: { form?: PipForm; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      {form === "plane" && (
        <>
          <path d="M60 6 4 28l20 8Z" fill="#ffffff" />
          <path d="M60 6 24 36l4 20 8-14Z" fill="#c9d6ff" />
          <path d="M60 6 36 42l14 8Z" fill="#8fa8ff" />
          <path d="M28 56l-4-20 12 6Z" fill="#ff7a4d" />
          <path d="M60 6 4 28l20 8 4 20 8-14 14 8Z M60 6 24 36 M60 6 36 42" fill="none" stroke="#10213f" strokeWidth="2.2" strokeLinejoin="round" />
        </>
      )}
      {form === "boat" && (
        <>
          <path d="M32 8 14 40h18Z" fill="#ffffff" />
          <path d="M32 8v32h18Z" fill="#c9d6ff" />
          <path d="M6 40h52L46 56H18Z" fill="#ff7a4d" />
          <path d="M32 8 14 40h36ZM6 40h52L46 56H18ZM32 8v32" fill="none" stroke="#10213f" strokeWidth="2.2" strokeLinejoin="round" />
        </>
      )}
      {form === "car" && (
        <>
          <path d="M16 30 24 16h18l10 14Z" fill="#c9d6ff" />
          <path d="M6 30h52v16H6Z" fill="#ff7a4d" />
          <path d="M16 30 24 16h18l10 14M6 30h52v16H6ZM33 16v14" fill="none" stroke="#10213f" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="18" cy="47" r="6" fill="#ffffff" stroke="#10213f" strokeWidth="2.2" />
          <circle cx="46" cy="47" r="6" fill="#ffffff" stroke="#10213f" strokeWidth="2.2" />
        </>
      )}
      {form === "train" && (
        <>
          <path d="M14 12h36v36H14Z" fill="#ffffff" />
          <path d="M14 34h36v14H14Z" fill="#ff7a4d" />
          <path d="M20 18h24v12H20Z" fill="#8fa8ff" />
          <path d="M14 12h36v36H14ZM20 18h24v12H20ZM22 48l-6 10M42 48l6 10M14 34h36" fill="none" stroke="#10213f" strokeWidth="2.2" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

/** Empty, success and error moments, narrated by Pip. */
export function PipNote({ title, children, form }: { title: string; children?: React.ReactNode; form?: PipForm }) {
  return (
    <div className="surface mx-auto grid max-w-md justify-items-center gap-3 p-8 text-center">
      <Pip form={form} className="size-16" />
      <p className="font-display text-xl font-bold">{title}</p>
      {children && <div className="grid justify-items-center gap-3 text-slate">{children}</div>}
    </div>
  );
}
