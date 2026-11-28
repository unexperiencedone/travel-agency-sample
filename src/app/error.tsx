"use client";
import { PipNote } from "@/components/Pip";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap py-20">
      <h1 className="sr-only">Something went wrong</h1>
      <PipNote title="We hit some turbulence">
        <p>This page could not load.</p>
        <button type="button" onClick={reset} className="btn btn-primary">Try again</button>
      </PipNote>
    </div>
  );
}
