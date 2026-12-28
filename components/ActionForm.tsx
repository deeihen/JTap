"use client";
import { useActionState } from "react";
import { act } from "@/app/actions";

export function ActionForm({ op, children, className = "row", submit, ghost }: {
  op: string; submit: string; children?: React.ReactNode; className?: string; ghost?: boolean;
}) {
  const [state, action, pending] = useActionState(act, null);
  return (
    <form action={action} className={className}>
      <input type="hidden" name="op" value={op} />
      {children}
      <button className={ghost ? "btn ghost" : "btn"} disabled={pending}>{pending ? "Working…" : submit}</button>
      <p role="status" className={state ? (state.ok ? "msg ok" : "msg bad") : "msg"}>{state?.msg}</p>
    </form>
  );
}
