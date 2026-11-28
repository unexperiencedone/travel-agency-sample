"use client";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, ViewTransition, type ReactNode } from "react";
import { slideType } from "@/lib/navigation";

/** Slides the old page out and the new one in whenever the address path changes. */
export function PageTransition({ children }: { children: ReactNode }) {
  const path = usePathname();
  const previous = useRef(path);
  // Runs after the new page is in place and before the animation starts. Working the direction
  // out here covers every kind of navigation, including returns to cached pages and browser Back.
  useLayoutEffect(() => {
    document.documentElement.dataset.slide = slideType(previous.current, path);
    previous.current = path;
  }, [path]);
  return (
    <ViewTransition key={path} enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
