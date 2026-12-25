"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Login failed.");
      router.push("/admin");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Login failed."); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}><div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> ADMINISTRATOR ACCESS</div><h1>Sign in</h1><p>Sign in to manage your site content.</p><label>Username<input required value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" /></label><label>Password<input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-orange auth-submit" disabled={busy}>{busy ? "Signing in…" : "Sign in to admin"}</button></form></main>;
}
