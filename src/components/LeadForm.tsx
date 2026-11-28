"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { play } from "@/lib/sound";
import type { LeadTopic } from "@/lib/types";
import { PipNote } from "./Pip";

export function LeadForm({ topic, prompt, cta = "Send request", context = "" }: { topic: LeadTopic; prompt: string; cta?: string; context?: string }) {
  const [state, setState] = useState<{ busy?: boolean; error?: string; reference?: string }>({});
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState({ busy: true });
    try {
      const note = String(f.get("message") ?? "");
      const res = await api<{ reference: string }>("/leads", "POST", {
        topic, name: f.get("name"), phone: f.get("phone"),
        message: [context, note].filter(Boolean).join(" | "),
        consent: f.get("consent") === "on",
      });
      setState({ reference: res.reference });
      play("success");
    } catch (err) {
      setState({ error: (err as Error).message });
    }
  }
  if (state.reference) {
    return (
      <div role="status"><PipNote title="Request received">
        <p>Your reference is <strong>{state.reference}</strong>. This is a demo, so nobody will call.</p>
        <button type="button" className="btn btn-quiet" onClick={() => setState({})}>Send another</button>
      </PipNote></div>
    );
  }
  return (
    <form onSubmit={submit} className="surface grid gap-4 p-5 md:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="field">Your name<input name="name" required maxLength={60} autoComplete="name" className="input" /></label>
        <label className="field">Phone<input name="phone" required type="tel" inputMode="tel" autoComplete="tel" pattern="\+?[0-9 ]{8,16}" title="8 to 16 digits" className="input" /></label>
      </div>
      <label className="field">{prompt}<textarea name="message" rows={3} maxLength={800} className="input" /></label>
      <label className="flex items-start gap-3 text-sm">
        <input name="consent" type="checkbox" required className="mt-0.5 size-5 shrink-0 accent-[var(--pick)]" />
        <span>I agree to be contacted about this request. See the <Link href="/policies/privacy" className="text-blue underline">privacy notice</Link>.</span>
      </label>
      {state.error && <p role="alert" className="font-semibold text-[#b42318] dark:text-[#ff9d90]">{state.error}</p>}
      <button disabled={state.busy} className="btn btn-primary justify-self-start">{state.busy ? "Sending..." : cta}</button>
    </form>
  );
}
