import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import credits from "@/data/credits.json";

export const metadata: Metadata = { title: "Photo credits" };

export default function Credits() {
  return (
    <div className="wrap pb-16">
      <PageHead title="Photo credits">Photos come from openly licensed sources. Each was resized, may be cropped, and has a light colour adjustment on screen. Adapted CC BY-SA photos remain under the same licence.</PageHead>
      <ul className="grid gap-x-8 gap-y-3 md:grid-cols-2">
        {credits.map((c) => (
          <li key={c.file} className="break-words text-sm">
            <strong className="block capitalize">{c.label}</strong>
            <a href={c.page} className="text-blue underline" rel="noopener noreferrer">{c.title}</a> by {c.creator || "unknown"}, {c.licenseUrl ? <a href={c.licenseUrl} className="underline" rel="noopener noreferrer license">{c.license}</a> : c.license}
          </li>
        ))}
      </ul>
    </div>
  );
}
