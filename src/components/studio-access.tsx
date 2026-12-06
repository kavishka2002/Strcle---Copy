"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { AppLanguageProvider, LanguageToggle, LocalizedUi, useAppLanguage } from "@/components/app-language";
import { DesktopUpdateManager } from "@/components/desktop-update-manager";
import { LocalAccountGate } from "@/components/local-account-gate";
import { TrialAccessBoundary } from "@/components/trial-access";
import type { DesktopActivationStatus } from "@/components/service-worker-registration";
import { P321_WORKSPACE_ID } from "@/data/local-account-seeds";
import { activateTenant } from "@/lib/database";

const subscribe = () => () => {};
const errorMessage = (error: unknown) => error instanceof Error ? error.message : "Something went wrong. Try again.";

export function StudioAccess({ children, demo = false }: { children: ReactNode; demo?: boolean }) {
  const platform = useSyncExternalStore(subscribe, () => window.littlePaperDesktop ? "desktop" : "browser", () => "loading");
  if (platform === "loading") return <div className="auth-loading">Opening LittlePaper…</div>;
  if (platform === "browser") {
    return demo
      ? <AppLanguageProvider><TrialAccessBoundary enabled editable><LocalWorkspace id="strcle-browser-demo">{children}</LocalWorkspace></TrialAccessBoundary></AppLanguageProvider>
      : <LocalAccountGate>{children}</LocalAccountGate>;
  }
  return <AppLanguageProvider><DesktopUpdateManager showSettings={false}/><DesktopActivation>{children}</DesktopActivation></AppLanguageProvider>;
}

function DesktopActivation({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<DesktopActivationStatus>();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      void window.littlePaperDesktop!.getActivationStatus().then(next => {
        if (active) setStatus(next);
      }).catch(cause => {
        if (active) {
          setStatus(undefined);
          setError(errorMessage(cause));
        }
      });
    };
    refresh();
    const interval = window.setInterval(refresh, 30_000);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  async function activate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const next = await window.littlePaperDesktop!.activateLicense(code);
      setStatus(next);
      if (next.allowed) setCode("");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  if (status?.allowed) return <LocalWorkspace>{children}</LocalWorkspace>;
  if (!status && !error) return <LocalizedUi><div className="auth-loading">Checking LittlePaper activation…</div></LocalizedUi>;
  return <LocalizedUi><main className="auth-page">
    <section className="auth-card">
      <div className="auth-welcome"><LanguageToggle/><h1>Activate LittlePaper</h1><p>Send your Device ID to get a code, then paste it below.</p></div>
      {status && <form className="auth-form" onSubmit={activate}>
        <label>Device ID<input className="text-input" readOnly value={status.deviceId} onFocus={event => event.target.select()}/></label>
        <button className="secondary-button" type="button" onClick={() => {
          void navigator.clipboard.writeText(status.deviceId).then(() => setCopied(true)).catch(() => setError("Select and copy the Device ID above."));
        }}>{copied ? "Copied" : "Copy Device ID"}</button>
        <label>Activation code<textarea className="text-input" rows={4} required maxLength={8192} value={code} onChange={event => {
          setCode(event.target.value);
          setError("");
        }}/></label>
        <button className="auth-submit" type="submit" disabled={busy || !code.trim()}>{busy ? "Activating…" : "Activate"}</button>
      </form>}
      {(error || status?.message) && <p className="auth-error" role="alert">{error || status?.message}</p>}
    </section>
  </main></LocalizedUi>;
}

function LocalWorkspace({ children, id = P321_WORKSPACE_ID }: { children: ReactNode; id?: string }) {
  const { setScope } = useAppLanguage();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void activateTenant(id).then(() => {
      if (active) {
        setScope(id);
        setReady(true);
      }
    }).catch(cause => { if (active) setError(errorMessage(cause)); });
    return () => { active = false; };
  }, [id, setScope]);

  if (error) return <LocalizedUi><div className="auth-loading" role="alert">{error}</div></LocalizedUi>;
  return ready ? children : <LocalizedUi><div className="auth-loading">Opening your workspace…</div></LocalizedUi>;
}

