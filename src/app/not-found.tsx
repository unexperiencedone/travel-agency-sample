import Link from "next/link";
import { PipNote } from "@/components/Pip";

export default function NotFound() {
  return (
    <div className="wrap py-20">
      <h1 className="sr-only">Page not found</h1>
      <PipNote title="This page flew off course">
        <p>The link may be wrong, or the demo restarted and forgot the trip.</p>
        <Link href="/" className="btn btn-primary">Back to home</Link>
      </PipNote>
    </div>
  );
}
