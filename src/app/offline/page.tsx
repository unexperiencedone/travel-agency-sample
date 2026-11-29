import type { Metadata } from "next";
import Link from "next/link";
import { PipNote } from "@/components/Pip";

export const metadata: Metadata = { title: "Offline" };

/** Shown by the service worker when the app opens a page it has not kept and there is no connection. */
export default function Offline() {
  return (
    <div className="wrap py-20">
      <h1 className="sr-only">You are offline</h1>
      <PipNote title="No connection right now">
        <p>Pages you opened before still work. Connect again to see new trips and prices.</p>
        <Link href="/" className="btn btn-primary">Back to home</Link>
      </PipNote>
    </div>
  );
}
