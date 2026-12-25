"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function SetupPage() {
  const router = useRouter();
  const [siteName, setSiteName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await fetch("/api/setup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ siteName, username, password }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Setup failed.");
      router.push("/logingin");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Setup failed."); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}><div className="eyebrow eyebrow-dark"><span className="eyebrow-line" /> FIRST-TIME SETUP</div><h1>Set up your site</h1><p>Create the site identity and initial administrator account. This form is disabled after setup is complete.</p><label>Site name<input required minLength={2} value={siteName} onChange={(e) => setSiteName(e.target.value)} autoComplete="organization" /></label><label>Administrator username<input required minLength={3} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" /></label><label>Administrator password<input required minLength={12} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /><small>Use at least 12 characters.</small></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-orange auth-submit" disabled={busy}>{busy ? "Setting up…" : "Complete setup"}</button></form></main>;
}
