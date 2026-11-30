"use client";

import { useEffect, useState } from "react";
import { House, Newspaper, Waves, ListChecks, ArrowsDownUp, ClockCounterClockwise, Key, SignOut, ArrowClockwise, CircleNotch, CheckCircle, WarningCircle } from "@phosphor-icons/react/dist/ssr";
import { AdminProvider, repoUrl, useAdmin } from "./store";
import { Login } from "./Login";
import { Dashboard } from "./Dashboard";
import { MediaList } from "./MediaList";
import { MediaEditor } from "./MediaEditor";
import { WavesView } from "./WavesView";
import { WaveResults } from "./WaveResults";
import { ImportExport } from "./ImportExport";
import { AuditView, AccessView } from "./Misc";

export type View = { name: "dashboard" } | { name: "media" } | { name: "edit"; id: string | null } | { name: "waves" } | { name: "results" } | { name: "io" } | { name: "audit" } | { name: "access" };

const NAV: { name: View["name"]; label: string; Icon: typeof House }[] = [
  { name: "dashboard", label: "Огляд", Icon: House },
  { name: "media", label: "Медіа", Icon: Newspaper },
  { name: "waves", label: "Хвилі моніторингу", Icon: Waves },
  { name: "results", label: "Результати хвилі", Icon: ListChecks },
  { name: "io", label: "Імпорт і експорт", Icon: ArrowsDownUp },
  { name: "audit", label: "Журнал змін", Icon: ClockCounterClockwise },
  { name: "access", label: "Доступ", Icon: Key },
];

const ROLE: Record<string, string> = { administrator: "Адміністратор", editor: "Редактор", reviewer: "Рецензент" };

function DeployStatus() {
  const { session, lastCommit } = useAdmin();
  const [state, setState] = useState<{ status: string; conclusion: string | null; url: string } | null>(null);
  useEffect(() => {
    if (!session || !lastCommit) return;
    let stop = false;
    const tick = async () => {
      try {
        const r = await session.gh.runs(lastCommit);
        const run = r.workflow_runs.find((w) => w.name === "deploy") ?? r.workflow_runs[0];
        if (run && !stop) setState({ status: run.status, conclusion: run.conclusion, url: run.html_url });
        if (!stop && (!run || run.status !== "completed")) setTimeout(tick, 8000);
      } catch { /* token may lack Actions scope */ }
    };
    void tick();
    return () => { stop = true; };
  }, [session, lastCommit]);
  if (!lastCommit) return null;
  if (!state) return <span className="adm-deploy"><CircleNotch size={14} className="spin" aria-hidden /> Зміни збережено, очікуємо збірку</span>;
  if (state.status !== "completed") return <a className="adm-deploy" href={state.url} target="_blank" rel="noopener"><CircleNotch size={14} className="spin" aria-hidden /> Сайт оновлюється…</a>;
  return state.conclusion === "success"
    ? <a className="adm-deploy is-ok" href={state.url} target="_blank" rel="noopener"><CheckCircle size={14} aria-hidden /> Сайт оновлено</a>
    : <a className="adm-deploy is-err" href={state.url} target="_blank" rel="noopener"><WarningCircle size={14} aria-hidden /> Збірка з помилкою</a>;
}

function Shell() {
  const { session, data, error, busy, signOut, reload } = useAdmin();
  const [view, setView] = useState<View>({ name: "dashboard" });
  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  if (!session || !data) return <Login />;
  const go = (v: View) => setView(v);
  const active = view.name === "edit" ? "media" : view.name;
  return (
    <div className="adm">
      <aside className="adm-side">
        <div className="adm-side__brand">
          <span className="display">Робочий простір</span>
          <a href={repoUrl} target="_blank" rel="noopener" className="adm-side__repo">репозиторій даних</a>
        </div>
        <nav aria-label="Розділи">
          <ul>
            {NAV.map((n) => (
              <li key={n.name}>
                <button type="button" className="adm-nav" aria-current={active === n.name ? "page" : undefined} onClick={() => go({ name: n.name } as View)}>
                  <n.Icon size={18} aria-hidden /> {n.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="adm-side__user">
          <img src={session.avatar} alt="" width={28} height={28} />
          <div>
            <p className="adm-side__login">{session.login}</p>
            <p className="adm-side__role">{session.role ? ROLE[session.role] : "Без ролі (лише перегляд)"}{!session.canPush ? " · немає права запису в репозиторій" : ""}</p>
          </div>
          <button type="button" className="icon-btn icon-btn--sm" onClick={signOut} title="Вийти"><SignOut size={16} aria-hidden /><span className="sr-only">Вийти</span></button>
        </div>
      </aside>
      <div className="adm-main">
        <div className="adm-top">
          <DeployStatus />
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => void reload()} disabled={busy}><ArrowClockwise size={14} aria-hidden /> Оновити дані</button>
        </div>
        {error ? <p className="adm-error" role="alert">{error}</p> : null}
        {view.name === "dashboard" && <Dashboard go={go} />}
        {view.name === "media" && <MediaList go={go} />}
        {view.name === "edit" && <MediaEditor id={view.id} go={go} />}
        {view.name === "waves" && <WavesView />}
        {view.name === "results" && <WaveResults />}
        {view.name === "io" && <ImportExport />}
        {view.name === "audit" && <AuditView />}
        {view.name === "access" && <AccessView />}
      </div>
    </div>
  );
}

export default function AdminApp() {
  return (
    <AdminProvider>
      <Shell />
    </AdminProvider>
  );
}
