"use client";
import { X } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useId, useRef, type ReactNode } from "react";

/** Bottom sheet on phones, centred panel on larger screens. Native dialog handles focus and Escape. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="sheet m-0 mt-auto max-h-[85dvh] w-full max-w-full overflow-y-auto rounded-t-[20px] bg-paper p-0 text-ink md:m-auto md:max-w-lg md:rounded-[20px]"
    >
      {/* Stays in place while closed, so the sheet slides away with its contents rather than empty. */}
      <div className="grid gap-4 p-5 pb-8">
        <div className="flex items-center justify-between gap-4">
          <h2 id={id} className="!text-2xl">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="chip !px-2.5"><X size={20} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
