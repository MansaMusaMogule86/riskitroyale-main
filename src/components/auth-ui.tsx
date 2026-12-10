"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { Fingerprint, KeyRound, ShieldCheck } from "lucide-react";
import { Brand } from "./brand";
import { changePassword, enrollMfa, sendRecovery, signIn, verifyMfa } from "@/server/actions";

export function AuthFrame({ children }: { children: React.ReactNode }) {
  return <main className="auth-layout"><div className="auth-grid" aria-hidden="true" />
    <div className="auth-wrap"><Brand /><section className="auth-card">{children}</section>
      <footer><ShieldCheck size={14} /> Private Riskit Royale workspace</footer></div>
  </main>;
}

export function AuthForm({ mode, configured, demo, expired }: {
  mode: "sign-in" | "recovery" | "update"; configured: boolean; demo?: boolean; expired?: boolean;
}) {
  const [result, formAction, pending] = useActionState(mode === "sign-in" ? signIn : mode === "recovery" ? sendRecovery : changePassword, {});
  const labels = {
    "sign-in": ["Sign in to your workspace", "Use your work email to access Royal Intelligence.", "Sign in"],
    recovery: ["Reset your password", "Enter your work email to request a recovery link.", "Send recovery link"],
    update: ["Choose a new password", "Use at least 12 characters.", "Update password"],
  }[mode];
  return <><div className="auth-symbol"><KeyRound size={23} /></div><h1>{labels[0]}</h1><p>{labels[1]}</p>
    {expired && <div className="notice bad">This recovery link has expired or was opened in a different browser.</div>}
    {!configured && <div className="notice">Supabase Auth is awaiting configuration.</div>}
    <form action={formAction} className="form-stack">
      {mode !== "update" && <label>Work email<input type="email" name="email" autoComplete="email" placeholder="you@riskitroyale.com" required /></label>}
      {mode !== "recovery" && <label>{mode === "update" ? "New password" : "Password"}<input type="password" name="password" autoComplete={mode === "update" ? "new-password" : "current-password"} required minLength={mode === "update" ? 12 : 1} /></label>}
      {result.error && <p role="alert" className="form-error">{result.error}</p>}{result.success && <p role="status">{result.success}</p>}
      <button className="button primary" disabled={pending || !configured}>{pending ? "Please wait…" : labels[2]}</button>
    </form>
    <div className="auth-links">{mode === "sign-in" ? <Link href="/login/recovery">Forgot password?</Link> : <Link href="/login">Back to sign in</Link>}
      {demo && <Link href="/command-center">Open development workspace</Link>}</div>
  </>;
}

export function MfaForm({ factor }: { factor?: string }) {
  const [current, setCurrent] = useState(factor ?? "");
  const [setup, setSetup] = useState<{ qr: string; secret: string }>();
  const [error, setError] = useState("");
  const [busy, startTransition] = useTransition();
  const [result, action, pending] = useActionState(verifyMfa, {});
  return <><div className="auth-symbol"><Fingerprint size={25} /></div><h1>Verify your identity</h1>
    <p>Your workspace role requires an authenticator app.</p>
    {!current && <button className="button primary" disabled={busy} onClick={() => startTransition(async () => {
      const enrollment = await enrollMfa();
      if (enrollment.id && enrollment.qr && enrollment.secret) {
        setCurrent(enrollment.id);
        setSetup({ qr: enrollment.qr, secret: enrollment.secret });
      } else setError(enrollment.error ?? "Authenticator enrollment could not start.");
    })}>Set up authenticator</button>}
    {setup && <div className="mfa-setup">
      {/* The QR is a data URI returned by Supabase and rendered as an image. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={setup.qr} alt="Scan this QR code with your authenticator app" width={156} height={156} />
      <p>Manual setup secret</p><code>{setup.secret}</code>
    </div>}
    {current && <form action={action} className="form-stack"><input type="hidden" name="factor" value={current} />
      <label>Authenticator code<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>
      <button className="button primary" disabled={pending}>{pending ? "Verifying…" : "Verify code"}</button>
    </form>}
    {(error || result.error) && <p role="alert" className="form-error">{error || result.error}</p>}
  </>;
}
