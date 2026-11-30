"use client";

import { useEffect, useState } from "react";
import { useAdmin, type Role } from "./store";

export function AuditView() {
  const { data, session } = useAdmin();
  const [commits, setCommits] = useState<{ sha: string; url: string; msg: string; who: string; at: string }[]>([]);
  useEffect(() => {
    session?.gh.commits("data").then((cs) => setCommits(cs.map((c) => ({ sha: c.sha.slice(0, 7), url: c.html_url, msg: c.commit.message.split("\n")[0]!, who: c.author?.login ?? c.commit.author.name, at: c.commit.author.date })))).catch(() => {});
  }, [session]);
  if (!data) return null;
  return (
    <div className="adm-page">
      <header className="adm-page__head"><h1 className="display">Журнал змін</h1><p className="adm-muted">Дії в робочому просторі та коміти до даних. Кожна зміна має автора й час, її можна переглянути й відкотити в історії репозиторію.</p></header>
      <section className="adm-card">
        <h2>Дії</h2>
        {data.audit.length ? (
          <ul className="adm-log">
            {data.audit.slice(0, 200).map((a) => <li key={a.id}><time>{new Date(a.at).toLocaleString("uk-UA")}</time><span>{a.actor}</span><span>{a.summary}</span></li>)}
          </ul>
        ) : <p className="adm-muted">Поки порожньо.</p>}
      </section>
      <section className="adm-card">
        <h2>Коміти до даних</h2>
        <ul className="adm-log">
          {commits.map((c) => <li key={c.sha}><time>{new Date(c.at).toLocaleString("uk-UA")}</time><span>{c.who}</span><a className="link" href={c.url} target="_blank" rel="noopener">{c.sha}</a> <span>{c.msg}</span></li>)}
        </ul>
      </section>
    </div>
  );
}

const ROLES: { value: Role; label: string; text: string }[] = [
  { value: "administrator", label: "Адміністратор", text: "доступ, налаштування, публікація хвиль, видалення" },
  { value: "editor", label: "Редактор", text: "додає й редагує медіа та історію участі" },
  { value: "reviewer", label: "Рецензент", text: "перевіряє й затверджує результати оцінювання" },
];

export function AccessView() {
  const { data, save, can, busy } = useAdmin();
  const [rows, setRows] = useState(() => data?.config.admins ?? []);
  const [login, setLogin] = useState("");
  if (!data) return null;
  const admin = can("manageAccess");
  const persist = (next: typeof rows, summary: string) => save({ config: { ...data.config, admins: next } } as never, "Update access", [{ action: "access", entityType: "config", entityId: "admins", summary }]).then((ok) => ok && setRows(next));
  const setFlag = (k: "historicalProfilesPublic" | "whiteListLayerEnabled", v: boolean) => save({ config: { ...data.config, [k]: v } } as never, `Update setting ${k}`, [{ action: "settings", entityType: "config", entityId: k, summary: `${k}: ${v ? "увімкнено" : "вимкнено"}` }]);
  return (
    <div className="adm-page">
      <header className="adm-page__head"><h1 className="display">Доступ і налаштування</h1></header>
      <section className="adm-card">
        <h2>Ролі</h2>
        <p className="adm-muted adm-small">Роль діє лише разом із правом запису в репозиторій на GitHub. Право запису видає власник репозиторію в Settings → Collaborators. Без ролі обліковий запис бачить дані, але нічого не змінює.</p>
        <ul className="adm-roles">{ROLES.map((r) => <li key={r.value}><strong>{r.label}</strong> — {r.text}</li>)}</ul>
        <table className="adm-table adm-table--plain">
          <thead><tr><th>GitHub</th><th>Роль</th><th /></tr></thead>
          <tbody>
            {rows.map((a, i) => (
              <tr key={a.github}>
                <td>{a.github}</td>
                <td><select className="adm-input" disabled={!admin} value={a.role} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, role: e.target.value as Role } : x)))}>{ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</select></td>
                <td>{admin && rows.filter((x) => x.role === "administrator").length > 1 || a.role !== "administrator" ? <button type="button" className="btn btn--ghost btn--sm" disabled={!admin} onClick={() => setRows(rows.filter((_, j) => j !== i))}>Прибрати</button> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {admin ? (
          <div className="adm-actions">
            <input className="adm-input" placeholder="логін GitHub" value={login} onChange={(e) => setLogin(e.target.value.trim())} aria-label="Логін GitHub" />
            <button type="button" className="btn btn--secondary btn--sm" disabled={!login || rows.some((r) => r.github === login)} onClick={() => { setRows([...rows, { github: login, role: "editor" }]); setLogin(""); }}>Додати</button>
            <button type="button" className="btn btn--primary btn--sm" disabled={busy} onClick={() => persist(rows, "Оновлено ролі доступу")}>Зберегти ролі</button>
          </div>
        ) : null}
      </section>
      <section className="adm-card">
        <h2>Публічність</h2>
        <label className="adm-check"><input type="checkbox" disabled={!admin || busy} checked={!!data.config.historicalProfilesPublic} onChange={(e) => setFlag("historicalProfilesPublic", e.target.checked)} /><span>Показувати за прямим посиланням профілі медіа, що вибули з актуального переліку</span></label>
        <label className="adm-check"><input type="checkbox" disabled={!admin || busy} checked={!!data.config.whiteListLayerEnabled} onChange={(e) => setFlag("whiteListLayerEnabled", e.target.checked)} /><span>Окремий шар Білого списку на мапі (після методологічного погодження ІМІ)</span></label>
      </section>
    </div>
  );
}
