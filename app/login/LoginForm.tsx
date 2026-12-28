"use client";
import { useActionState, useState } from "react";
import { login } from "./actions";

export function LoginForm({ setup }: { setup: boolean }) {
  const [error, action, pending] = useActionState(login, "");
  const [username, setUsername] = useState("");
  const [show, setShow] = useState(false);
  const type = show ? "text" : "password";
  return (
    <form action={action}>
      <label>Username<input name="username" autoComplete="username" required maxLength={60} autoFocus value={username} onChange={(e) => setUsername(e.target.value)} /></label>
      <label>Password<input name="password" type={type} autoComplete={setup ? "new-password" : "current-password"} required minLength={setup ? 8 : undefined} maxLength={128} /></label>
      {setup && <label>Confirm password<input name="confirm" type={type} autoComplete="new-password" required /></label>}
      <label className="row" style={{ alignItems: "center", gap: 8 }}><input type="checkbox" checked={show} onChange={() => setShow(!show)} style={{ minHeight: 20 }} />Show password</label>
      <button className="btn" disabled={pending}>{pending ? "Please wait…" : setup ? "Create account" : "Log in"}</button>
      <p role="alert" className="msg bad">{error}</p>
    </form>
  );
}
