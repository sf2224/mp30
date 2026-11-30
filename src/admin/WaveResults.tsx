"use client";

import { useMemo, useState } from "react";
import { UploadSimple } from "@phosphor-icons/react/dist/ssr";
import { useAdmin } from "./store";
import { MEMBERSHIP_STATUS, type Membership } from "@/lib/schema";
import { MEDIA_TYPE_SHORT, normalize } from "@/lib/text";
import { parseCsv } from "./csv";

const MS_LABEL: Record<string, string> = { included: "Включено", not_selected: "Не увійшло", not_assessed: "Не оцінювалося", unknown: "Невідомо", pending: "Очікує" };

/**
 * Bulk results for one wave. Edits stay local until "Publish wave": then memberships, the wave status,
 * the current wave and every media's map status change in a single commit. Before that the site keeps
 * showing the previous wave.
 */
export function WaveResults() {
  const { data: maybe, save, can, busy } = useAdmin();
  const data = maybe!; // rendered only after data has loaded
  const candidates = data ? [...data.waves.waves].sort((a, b) => b.number - a.number) : [];
  const [waveId, setWaveId] = useState(() => candidates.find((w) => w.status !== "published" && w.status !== "archived")?.id ?? data?.waves.currentWaveId ?? "");
  const [draft, setDraft] = useState<Record<string, Membership["status"] | "">>({});
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [f, setF] = useState({ q: "", region: "", type: "", prev: "" });
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const wave = data.waves.waves.find((w) => w.id === waveId);
  const prevWave = wave ? [...data.waves.waves].filter((w) => w.number < wave.number && (w.status === "published" || w.status === "archived")).sort((a, b) => b.number - a.number)[0] : undefined;
  const statusOf = (mediaId: string, wId?: string) => data.memberships.find((m) => m.mediaId === mediaId && m.waveId === wId && m.projectType === "recommended_map")?.status ?? "";
  const current = (id: string) => (id in draft ? draft[id]! : statusOf(id, waveId));

  const rows = useMemo(() => data.media.filter((m) => m.publicationStatus !== "archived").filter((m) =>
    (!f.q || normalize(m.name).includes(normalize(f.q))) && (!f.region || m.primaryRegionId === f.region) && (!f.type || m.mediaType === f.type) &&
    (!f.prev || (f.prev === "none" ? !statusOf(m.id, prevWave?.id) : statusOf(m.id, prevWave?.id) === f.prev)),
  ), [data, f, prevWave]); // eslint-disable-line react-hooks/exhaustive-deps

  const summary = useMemo(() => {
    const out = { added: [] as string[], confirmed: [] as string[], dropped: [] as string[], returned: [] as string[] };
    for (const m of data.media) {
      const now = current(m.id);
      const before = statusOf(m.id, prevWave?.id);
      const everBefore = data.memberships.some((x) => x.mediaId === m.id && x.status === "included" && x.waveId !== waveId);
      if (now === "included" && before === "included") out.confirmed.push(m.name);
      else if (now === "included" && everBefore) out.returned.push(m.name);
      else if (now === "included") out.added.push(m.name);
      else if (before === "included") out.dropped.push(m.name);
    }
    return out;
  }, [data, draft, waveId, prevWave]); // eslint-disable-line react-hooks/exhaustive-deps

  const setMany = (status: Membership["status"] | "") => { setDraft((d) => { const n = { ...d }; sel.forEach((id) => { n[id] = status; }); return n; }); };
  const copyPrev = () => { const n: Record<string, Membership["status"] | ""> = {}; for (const m of data.media) { if (statusOf(m.id, prevWave?.id) === "included") n[m.id] = "included"; } setDraft((d) => ({ ...n, ...d })); };

  const onImport = async (file: File) => {
    const text = await file.text();
    let rows: Record<string, string>[] = [];
    try { rows = file.name.endsWith(".json") ? JSON.parse(text) : parseCsv(text); } catch (e) { setImportMsg("Не вдалося прочитати файл: " + String(e)); return; }
    const bySlug = new Map(data.media.map((m) => [m.slug, m.id]));
    const byName = new Map(data.media.map((m) => [normalize(m.name), m.id]));
    const byId = new Set(data.media.map((m) => m.id));
    const n: Record<string, Membership["status"]> = {};
    const misses: string[] = [];
    for (const r of rows) {
      const key = r.id || r.slug || r.name || "";
      const id = byId.has(key) ? key : bySlug.get(key) ?? byName.get(normalize(key));
      const st = (r.status || "included") as Membership["status"];
      if (!id || !MEMBERSHIP_STATUS.includes(st)) { misses.push(key || JSON.stringify(r)); continue; }
      n[id] = st;
    }
    setDraft((d) => ({ ...d, ...n }));
    setImportMsg(`Імпортовано ${Object.keys(n).length} рядків.${misses.length ? ` Не розпізнано ${misses.length}: ${misses.slice(0, 8).join(", ")}${misses.length > 8 ? "…" : ""}` : ""}`);
  };

  const commitDraft = async (publish: boolean) => {
    if (!wave) return;
    const now = new Date().toISOString().slice(0, 10);
    const others = data.memberships.filter((m) => !(m.waveId === waveId && m.projectType === "recommended_map" && m.mediaId in draft));
    const changed: Membership[] = Object.entries(draft).filter(([, st]) => st).map(([mediaId, st]) => {
      const prev = data.memberships.find((m) => m.mediaId === mediaId && m.waveId === waveId && m.projectType === "recommended_map");
      return { id: prev?.id ?? `ms-${mediaId.slice(2)}-${waveId}`, mediaId, waveId, projectType: "recommended_map", status: st as Membership["status"], assessmentId: prev?.assessmentId ?? null, sourceReference: prev?.sourceReference ?? `Результати ${wave.title}`, confirmedAt: now, confirmedBy: null, publicNote: prev?.publicNote ?? null, verification: "confirmed" };
    });
    const memberships = [...others, ...changed];
    if (!publish) {
      const ok = await save({ memberships }, `Wave results draft: ${wave.number}`, [{ action: "update", entityType: "wave", entityId: wave.id, summary: `Збережено чернетку результатів: ${wave.title} (${changed.length} записів)` }]);
      if (ok) setDraft({});
      return;
    }
    const included = new Set(memberships.filter((m) => m.waveId === waveId && m.status === "included").map((m) => m.mediaId));
    const media = data.media.map((m) => ({ ...m, mapStatus: included.has(m.id) ? ("active" as const) : m.publicationStatus === "draft" ? m.mapStatus : ("inactive" as const), updatedAt: included.has(m.id) !== (m.mapStatus === "active") ? new Date().toISOString() : m.updatedAt }));
    const waves = { currentWaveId: waveId, waves: data.waves.waves.map((w) => (w.id === waveId ? { ...w, status: "published" as const, officialCount: w.officialCount ?? included.size, publishedAt: w.publishedAt ?? now } : w)) };
    const ok = await save({ memberships, media, waves }, `Publish wave ${wave.number}`, [{ action: "publish", entityType: "wave", entityId: wave.id, summary: `Опубліковано ${wave.title}: ${included.size} медіа (нові ${summary.added.length}, повернулися ${summary.returned.length}, вибули ${summary.dropped.length})` }]);
    if (ok) { setDraft({}); setConfirm(false); }
  };

  const includedCount = data.media.filter((m) => current(m.id) === "included").length;
  const editable = can("publishWave") || can("edit");
  return (
    <div className="adm-page">
      <header className="adm-page__head">
        <h1 className="display">Результати хвилі</h1>
        <p className="adm-muted">Зміни зберігаються як чернетка й не видимі на сайті, доки хвилю не опубліковано. Попередні хвилі ніколи не перезаписуються.</p>
      </header>
      <div className="adm-filters">
        <select className="adm-input" value={waveId} onChange={(e) => { setWaveId(e.target.value); setDraft({}); setSel(new Set()); }} aria-label="Хвиля">
          {candidates.map((w) => <option key={w.id} value={w.id}>{w.title} · {w.periodLabel}{w.id === data.waves.currentWaveId ? " (актуальна)" : ""}</option>)}
        </select>
        <input className="adm-input" placeholder="Назва" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} aria-label="Пошук" />
        <select className="adm-input" value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })} aria-label="Область"><option value="">Усі області</option>{data.regions.map((r) => <option key={r.id} value={r.id}>{r.shortName}</option>)}</select>
        <select className="adm-input" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })} aria-label="Тип"><option value="">Усі типи</option>{Object.entries(MEDIA_TYPE_SHORT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select className="adm-input" value={f.prev} onChange={(e) => setF({ ...f, prev: e.target.value })} aria-label="Статус у попередній хвилі"><option value="">Попередня хвиля: будь-який</option><option value="included">Було включено</option><option value="none">Немає запису</option><option value="not_selected">Не увійшло</option></select>
      </div>

      {editable ? (
        <div className="adm-bulk">
          <span className="adm-muted adm-small">Обрано: {sel.size}</span>
          <button type="button" className="btn btn--secondary btn--sm" disabled={!sel.size} onClick={() => setMany("included")}>Включено</button>
          <button type="button" className="btn btn--secondary btn--sm" disabled={!sel.size} onClick={() => setMany("not_selected")}>Не увійшло</button>
          <button type="button" className="btn btn--secondary btn--sm" disabled={!sel.size} onClick={() => setMany("pending")}>Очікує</button>
          <button type="button" className="btn btn--ghost btn--sm" disabled={!sel.size} onClick={() => setMany("")}>Очистити</button>
          {prevWave ? <button type="button" className="btn btn--ghost btn--sm" onClick={copyPrev}>Перенести «включено» з {prevWave.title}</button> : null}
          <label className="btn btn--ghost btn--sm"><UploadSimple size={14} aria-hidden /> Імпорт CSV/JSON<input type="file" accept=".csv,.json" hidden onChange={(e) => e.target.files?.[0] && onImport(e.target.files[0])} /></label>
        </div>
      ) : null}
      {importMsg ? <p className="adm-note">{importMsg} Колонки: id, slug або name та status (included, not_selected, not_assessed, pending).</p> : null}

      <div className="adm-table-wrap adm-table-wrap--tall">
        <table className="adm-table adm-table--plain">
          <thead><tr>
            <th><input type="checkbox" aria-label="Обрати всі" checked={rows.length > 0 && rows.every((r) => sel.has(r.id))} onChange={(e) => setSel(e.target.checked ? new Set(rows.map((r) => r.id)) : new Set())} /></th>
            <th>Медіа</th><th>{prevWave ? prevWave.title : "Попередня"}</th><th>{wave?.title}</th>
          </tr></thead>
          <tbody>
            {rows.map((m) => {
              const before = statusOf(m.id, prevWave?.id);
              const now = current(m.id);
              const changed = m.id in draft;
              return (
                <tr key={m.id} className={changed ? "is-changed" : undefined}>
                  <td><input type="checkbox" aria-label={`Обрати ${m.name}`} checked={sel.has(m.id)} onChange={(e) => setSel((s) => { const n = new Set(s); if (e.target.checked) n.add(m.id); else n.delete(m.id); return n; })} /></td>
                  <td><span className="adm-name">{m.name}</span><span className="adm-sub">{MEDIA_TYPE_SHORT[m.mediaType]}</span></td>
                  <td>{before ? MS_LABEL[before] : <span className="adm-muted">—</span>}</td>
                  <td>
                    <select className="adm-input" value={now} disabled={!editable} onChange={(e) => setDraft((d) => ({ ...d, [m.id]: e.target.value as Membership["status"] | "" }))} aria-label={`Статус ${m.name}`}>
                      <option value="">—</option>
                      {MEMBERSHIP_STATUS.map((s) => <option key={s} value={s}>{MS_LABEL[s]}</option>)}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section className="adm-card">
        <h2>Підсумок змін: {wave?.title}</h2>
        <ul className="adm-todo">
          <li><span>Буде на Мапі</span><strong className="num">{includedCount}</strong></li>
          <li><span>Нові медіа</span><strong className="num">{summary.added.length}</strong></li>
          <li><span>Підтвердили участь</span><strong className="num">{summary.confirmed.length}</strong></li>
          <li><span>Повернулися після перерви</span><strong className="num">{summary.returned.length}</strong></li>
          <li><span>Вибули</span><strong className="num">{summary.dropped.length}</strong></li>
        </ul>
        {summary.dropped.length ? <details><summary className="adm-muted adm-small">Хто вибуває</summary><p className="adm-small">{summary.dropped.join(", ")}</p></details> : null}
        {editable ? (
          <div className="adm-actions">
            <button type="button" className="btn btn--secondary" disabled={busy || !Object.keys(draft).length} onClick={() => commitDraft(false)}>Зберегти чернетку</button>
            {can("publishWave") ? (
              confirm ? (
                <>
                  <button type="button" className="btn btn--primary" disabled={busy} onClick={() => commitDraft(true)}>Підтвердити публікацію</button>
                  <button type="button" className="btn btn--ghost" onClick={() => setConfirm(false)}>Скасувати</button>
                </>
              ) : <button type="button" className="btn btn--primary" disabled={busy || !includedCount} onClick={() => setConfirm(true)}>Опублікувати хвилю</button>
            ) : <span className="adm-muted adm-small">Публікує хвилю адміністратор</span>}
          </div>
        ) : null}
        {confirm ? <p className="adm-note">Після підтвердження {wave?.title} стане актуальною: Мапа, статистика, кольори областей, відзнаки й пошук оновляться разом, одним комітом. Вибулі медіа зникнуть з Мапи, але збережуть історію.</p> : null}
      </section>
    </div>
  );
}
