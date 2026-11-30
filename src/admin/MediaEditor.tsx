"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Trash, UploadSimple } from "@phosphor-icons/react/dist/ssr";
import { useAdmin } from "./store";
import type { View } from "./AdminApp";
import { MAP_LABEL, PUB_LABEL } from "./MediaList";
import { WaveMedal } from "@/components/WaveMedal";
import { LEVELS, MEDIA_TYPES, MEMBERSHIP_STATUS, type Assessment, type Level, type Media, type Membership } from "@/lib/schema";
import { LEVEL_LABEL, MEDIA_TYPE_LABEL, slugify } from "@/lib/text";
import { BASE } from "@/lib/paths";
import { summarize } from "@/lib/history";

const TABS = ["Основне", "Візуальні матеріали", "Оцінювання", "Проєкти", "Історія участі"] as const;
const MS_LABEL: Record<string, string> = { included: "Включено", not_selected: "Не увійшло", not_assessed: "Не оцінювалося", unknown: "Невідомо", pending: "Очікує результатів" };

function blank(): Media {
  const now = new Date().toISOString();
  return {
    id: "m-new-" + Date.now().toString(36), sourceId: null, slug: "", name: "", alternativeNames: [], description: null, websiteUrl: null, logo: null, cover: null,
    mediaType: "online", coverage: "regional", primaryRegionId: null, locality: null, foundedYear: null, editorialPolicyUrl: null, ownershipInfoUrl: null,
    contactsUrl: null, advertisingPolicyUrl: null, correctionsPolicyUrl: null, publicSocialLinks: [], sourceUrl: null, sourceAddedAt: now.slice(0, 10),
    createdAt: now, updatedAt: now, publicationStatus: "draft", mapStatus: "pending_review",
  };
}

async function toWebp(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 256 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), "image/webp", 0.88));
  const buf = new Uint8Array(await blob.arrayBuffer());
  let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return btoa(s);
}

export function MediaEditor({ id, go }: { id: string | null; go: (v: View) => void }) {
  const { data, save, can, busy } = useAdmin();
  const original = id ? data!.media.find((m) => m.id === id) ?? null : null;
  const [m, setM] = useState<Media>(() => original ? structuredClone(original) : blank());
  const [tab, setTab] = useState<(typeof TABS)[number]>("Основне");
  const [logo, setLogo] = useState<{ base64: string; preview: string } | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const cur = data!.waves.currentWaveId;
  const [assess, setAssess] = useState<Assessment>(() => data!.assessments.find((a) => a.mediaId === m.id && a.waveId === cur) ?? {
    id: `as-${m.id.slice(2)}-${cur}`, mediaId: m.id, waveId: cur, methodologyVersionId: data!.waves.waves.find((w) => w.id === cur)?.methodologyVersionId ?? null,
    transparency: "not_assessed", standards: "not_assessed", ethics: "not_assessed", indicators: [], assessedAt: null, approvalStatus: "draft", approvedAt: null, sourceReference: null,
  });
  const [ms, setMs] = useState<Membership[]>(() => data!.memberships.filter((x) => x.mediaId === m.id && x.projectType === "recommended_map"));
  const wl = data!.whitelist.media.find((w) => w.mapMediaId === m.id);
  const [wlId, setWlId] = useState<string>(wl?.id ?? "");
  const [confirmDel, setConfirmDel] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const editable = can("edit");
  const waves = useMemo(() => data!.waves.waves.filter((w) => w.status === "published" || w.status === "archived").sort((a, b) => a.number - b.number), [data]);

  if (!data) return null;
  const upd = <K extends keyof Media>(k: K, v: Media[K]) => setM((p) => ({ ...p, [k]: v }));
  const url = (v: string) => (v.trim() ? (/^https?:\/\//.test(v.trim()) ? v.trim() : "https://" + v.trim()) : null);

  const persist = async (overrides: Partial<Media>, action: string, summary: string) => {
    const now = new Date().toISOString();
    let next: Media = { ...m, ...overrides, updatedAt: now };
    if (!next.slug) next.slug = slugify(next.name);
    if (next.id.startsWith("m-new-")) next.id = "m-" + next.slug;
    if (data.media.some((x) => x.id === next.id && x.id !== original?.id)) next = { ...next, id: next.id + "-" + Date.now().toString(36).slice(-4) };
    const extra: { path: string; base64?: string; delete?: boolean }[] = [];
    if (logo) { next.logo = `/logos/${next.slug}.webp`; extra.push({ path: `public${next.logo}`, base64: logo.base64 }); }
    else if (removeLogo && original?.logo) { extra.push({ path: `public${original.logo}`, delete: true }); next.logo = null; }
    const media = original ? data.media.map((x) => (x.id === original.id ? next : x)) : [...data.media, next];
    const fixId = (x: Membership) => ({ ...x, mediaId: next.id });
    const memberships = [...data.memberships.filter((x) => !(x.mediaId === (original?.id ?? m.id) && x.projectType === "recommended_map")), ...ms.map(fixId)];
    const assessments = assess.transparency === "not_assessed" && assess.standards === "not_assessed" && assess.ethics === "not_assessed" && !data.assessments.some((a) => a.id === assess.id)
      ? data.assessments
      : [...data.assessments.filter((a) => a.id !== assess.id), { ...assess, mediaId: next.id }];
    const whitelist = { ...data.whitelist, media: data.whitelist.media.map((w) => (w.id === wlId ? { ...w, mapMediaId: next.id } : w.mapMediaId === next.id ? { ...w, mapMediaId: null } : w)) };
    const ok = await save({ media, memberships, assessments, whitelist }, `${action}: ${next.slug}`, [{ action, entityType: "media", entityId: next.id, summary: `${summary}: ${next.name}` }], extra);
    if (ok) { setM(next); setLogo(null); setRemoveLogo(false); if (!original) go({ name: "edit", id: next.id }); }
  };

  const remove = async () => {
    if (!original) return;
    const ok = await save(
      { media: data.media.filter((x) => x.id !== original.id), memberships: data.memberships.filter((x) => x.mediaId !== original.id), assessments: data.assessments.filter((a) => a.mediaId !== original.id) },
      `Delete media: ${original.slug}`,
      [{ action: "delete", entityType: "media", entityId: original.id, summary: `Видалено медіа: ${original.name}` }],
      original.logo ? [{ path: `public${original.logo}`, delete: true }] : [],
    );
    if (ok) go({ name: "media" });
  };

  const setWave = (waveId: string, status: Membership["status"] | "") => {
    setMs((p) => {
      const rest = p.filter((x) => x.waveId !== waveId);
      if (!status) return rest;
      const prev = p.find((x) => x.waveId === waveId);
      return [...rest, { id: prev?.id ?? `ms-${m.id.slice(2)}-${waveId}`, mediaId: m.id, waveId, projectType: "recommended_map", status, assessmentId: null, sourceReference: prev?.sourceReference ?? null, confirmedAt: new Date().toISOString().slice(0, 10), confirmedBy: null, publicNote: prev?.publicNote ?? null, verification: "confirmed" }];
    });
  };
  const preview = summarize(data.waves.waves, ms, cur);
  const approvalBlocked = assess.approvalStatus === "approved" && !can("approve") && data.assessments.find((a) => a.id === assess.id)?.approvalStatus !== "approved";

  return (
    <div className="adm-page">
      <button type="button" className="btn btn--ghost btn--sm adm-back" onClick={() => go({ name: "media" })}><ArrowLeft size={14} aria-hidden /> До переліку</button>
      <header className="adm-page__head adm-page__head--row">
        <div>
          <h1 className="display">{original ? m.name || "Без назви" : "Нове медіа"}</h1>
          <p className="adm-muted">
            <span className={`adm-pill adm-pill--${m.publicationStatus}`}>{PUB_LABEL[m.publicationStatus]}</span>{" "}
            <span className={`adm-pill adm-pill--${m.mapStatus}`}>{MAP_LABEL[m.mapStatus]}</span>
            {original && m.publicationStatus === "published" ? <> · <a className="link" href={`${BASE}/media/${m.slug}/`} target="_blank" rel="noopener">Публічна сторінка <ArrowUpRight size={12} aria-hidden style={{ display: "inline" }} /></a></> : null}
          </p>
        </div>
        {editable ? (
          <div className="adm-actions">
            <button type="button" className="btn btn--secondary" disabled={busy || !m.name} onClick={() => persist({ publicationStatus: original?.publicationStatus ?? "draft" }, "Update media", "Збережено зміни")}>Зберегти</button>
            {m.publicationStatus !== "published" ? <button type="button" className="btn btn--primary" disabled={busy || !m.name || !m.primaryRegionId} onClick={() => persist({ publicationStatus: "published" }, "Publish media", "Опубліковано")}>Опублікувати</button> : null}
          </div>
        ) : null}
      </header>

      <div role="tablist" className="adm-tabs" aria-label="Розділи картки">
        {TABS.map((t) => <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      <fieldset className="adm-form" disabled={!editable && tab !== "Оцінювання"}>
        {tab === "Основне" && (
          <>
            <div className="adm-row">
              <label className="adm-field adm-field--grow"><span>Назва *</span><input value={m.name} onChange={(e) => upd("name", e.target.value)} maxLength={160} required /></label>
              <label className="adm-field"><span>Slug (адреса сторінки)</span><input value={m.slug} placeholder={slugify(m.name)} onChange={(e) => upd("slug", slugify(e.target.value))} disabled={!!original && m.publicationStatus === "published"} /></label>
            </div>
            <label className="adm-field"><span>Альтернативні назви, через кому</span><input value={m.alternativeNames.join(", ")} onChange={(e) => upd("alternativeNames", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} /></label>
            <div className="adm-row">
              <label className="adm-field"><span>Тип медіа</span><select value={m.mediaType} onChange={(e) => upd("mediaType", e.target.value as Media["mediaType"])}>{MEDIA_TYPES.map((t) => <option key={t} value={t}>{MEDIA_TYPE_LABEL[t]}</option>)}</select></label>
              <label className="adm-field"><span>Масштаб</span><select value={m.coverage ?? ""} onChange={(e) => upd("coverage", (e.target.value || null) as Media["coverage"])}><option value="">Не вказано</option><option value="regional">Регіональне</option><option value="national">Загальнонаціональне</option></select></label>
              <label className="adm-field"><span>Область *</span><select value={m.primaryRegionId ?? ""} onChange={(e) => upd("primaryRegionId", e.target.value || null)}><option value="">Оберіть область</option>{data.regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
            </div>
            <div className="adm-row">
              <label className="adm-field"><span>Населений пункт</span><input value={m.locality ?? ""} onChange={(e) => upd("locality", e.target.value || null)} /></label>
              <label className="adm-field"><span>Рік заснування</span><input inputMode="numeric" value={m.foundedYear ?? ""} onChange={(e) => upd("foundedYear", /^\d{4}$/.test(e.target.value) ? +e.target.value : null)} /></label>
              <label className="adm-field adm-field--grow"><span>Вебсайт</span><input value={m.websiteUrl ?? ""} onChange={(e) => upd("websiteUrl", url(e.target.value))} /></label>
            </div>
            <label className="adm-field"><span>Опис</span><textarea rows={6} value={m.description ?? ""} onChange={(e) => upd("description", e.target.value || null)} /></label>
            <p className="adm-muted adm-small">Не вказуйте точну адресу редакції, приватні контакти чи інше, що може загрожувати журналістам.</p>
            <h3 className="adm-h3">Відкритість редакції</h3>
            <div className="adm-row adm-row--2">
              {([["editorialPolicyUrl", "Редакційна політика"], ["contactsUrl", "Контакти редакції"], ["ownershipInfoUrl", "Інформація про власність"], ["advertisingPolicyUrl", "Маркування реклами"], ["correctionsPolicyUrl", "Виправлення помилок"]] as const).map(([k, l]) => (
                <label key={k} className="adm-field"><span>{l}</span><input value={m[k] ?? ""} onChange={(e) => upd(k, url(e.target.value))} /></label>
              ))}
            </div>
            {original ? (
              <div className="adm-danger">
                <h3 className="adm-h3">Видимість</h3>
                <div className="adm-actions">
                  {m.publicationStatus !== "hidden" ? <button type="button" className="btn btn--secondary btn--sm" disabled={busy} onClick={() => persist({ publicationStatus: "hidden" }, "Hide media", "Приховано")}>Приховати</button> : null}
                  {m.publicationStatus !== "archived" ? <button type="button" className="btn btn--secondary btn--sm" disabled={busy} onClick={() => persist({ publicationStatus: "archived", mapStatus: "inactive" }, "Archive media", "Архівовано")}>Архівувати</button> : null}
                  {m.publicationStatus === "hidden" || m.publicationStatus === "archived" ? <button type="button" className="btn btn--secondary btn--sm" disabled={busy} onClick={() => persist({ publicationStatus: "published" }, "Restore media", "Відновлено")}>Відновити</button> : null}
                </div>
                {can("delete") ? (
                  <details className="adm-delete">
                    <summary>Видалити назавжди</summary>
                    <p className="adm-muted adm-small">Видалення прибирає медіа, його історію участі та оцінки. Зазвичай достатньо архівування. Щоб підтвердити, введіть назву медіа.</p>
                    <div className="adm-row">
                      <input className="adm-input" value={confirmDel} onChange={(e) => setConfirmDel(e.target.value)} aria-label="Назва для підтвердження" />
                      <button type="button" className="btn btn--sm adm-btn-danger" disabled={busy || confirmDel !== m.name} onClick={remove}><Trash size={14} aria-hidden /> Видалити</button>
                    </div>
                  </details>
                ) : null}
              </div>
            ) : null}
          </>
        )}

        {tab === "Візуальні матеріали" && (
          <div className="adm-logo">
            <div className="adm-logo__box">
              {logo ? <img src={logo.preview} alt="Новий логотип" /> : m.logo && !removeLogo ? <img src={`${BASE}${m.logo}`} alt="Поточний логотип" /> : <span className="adm-muted">Немає логотипа</span>}
            </div>
            <div className="adm-actions">
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; if (f.size > 5e6) { alert("Файл більший за 5 МБ"); return; } const b = await toWebp(f); setLogo({ base64: b, preview: "data:image/webp;base64," + b }); setRemoveLogo(false); }} />
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => fileRef.current?.click()}><UploadSimple size={14} aria-hidden /> {m.logo ? "Замінити" : "Завантажити"}</button>
              {m.logo || logo ? <button type="button" className="btn btn--ghost btn--sm" onClick={() => { setLogo(null); setRemoveLogo(true); }}>Видалити</button> : null}
            </div>
            <p className="adm-muted adm-small">PNG, JPEG або WebP до 5 МБ. Зображення зменшується до 256 px і зберігається у WebP. Завантажуйте лише логотипи, на використання яких є дозвіл редакції.</p>
          </div>
        )}

        {tab === "Оцінювання" && (
          <fieldset className="adm-form" disabled={!editable && !can("approve")}>
            <p className="adm-muted">Хвиля: {data.waves.waves.find((w) => w.id === cur)?.title}. Правило переведення результатів у рівні ще не затверджене, тому рівні вносяться вручну за висновком аналітиків.</p>
            <div className="adm-row">
              {(["transparency", "standards", "ethics"] as const).map((k) => (
                <label key={k} className="adm-field"><span>{k === "transparency" ? "Прозорість" : k === "standards" ? "Професійні стандарти" : "Журналістська етика"}</span>
                  <select value={assess[k]} onChange={(e) => setAssess((a) => ({ ...a, [k]: e.target.value as Level }))}>{LEVELS.map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}</select>
                </label>
              ))}
            </div>
            <div className="adm-row">
              <label className="adm-field"><span>Дата оцінювання</span><input type="date" value={assess.assessedAt ?? ""} onChange={(e) => setAssess((a) => ({ ...a, assessedAt: e.target.value || null }))} /></label>
              <label className="adm-field adm-field--grow"><span>Джерело оцінювання</span><input value={assess.sourceReference ?? ""} onChange={(e) => setAssess((a) => ({ ...a, sourceReference: e.target.value || null }))} /></label>
            </div>
            <label className="adm-field"><span>Статус затвердження</span>
              <select value={assess.approvalStatus} onChange={(e) => setAssess((a) => ({ ...a, approvalStatus: e.target.value as Assessment["approvalStatus"], approvedAt: e.target.value === "approved" ? new Date().toISOString().slice(0, 10) : null }))}>
                <option value="draft">Чернетка</option>
                <option value="in_review">На перевірці</option>
                <option value="approved" disabled={!can("approve")}>Затверджено{!can("approve") ? " (лише рецензент)" : ""}</option>
              </select>
            </label>
            <p className="adm-muted adm-small">На сайті показуються лише затверджені оцінки. Затверджувати може рецензент або адміністратор.</p>
            {(can("approve") || editable) ? <button type="button" className="btn btn--primary" disabled={busy || approvalBlocked} onClick={() => persist({}, "Update assessment", "Оновлено оцінювання")}>Зберегти оцінювання</button> : null}
          </fieldset>
        )}

        {tab === "Проєкти" && (
          <>
            <label className="adm-field"><span>Мапа рекомендованих медіа: актуальна участь</span>
              <select value={m.mapStatus} onChange={(e) => upd("mapStatus", e.target.value as Media["mapStatus"])}>{Object.entries(MAP_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </label>
            <p className="adm-muted adm-small">Зазвичай статус змінюється автоматично під час публікації хвилі в розділі «Результати хвилі».</p>
            <label className="adm-field"><span>Білий список ІМІ ({data.whitelist.period.label})</span>
              <select value={wlId} onChange={(e) => setWlId(e.target.value)}>
                <option value="">Не входить</option>
                {data.whitelist.media.map((w) => <option key={w.id} value={w.id} disabled={!!w.mapMediaId && w.mapMediaId !== m.id}>{w.name}{w.domain ? ` (${w.domain})` : ""}</option>)}
              </select>
            </label>
            <p className="adm-muted adm-small">Статуси незалежні: зв'язок лише показує золоту позначку на картці і не впливає на участь у Мапі.</p>
            <button type="button" className="btn btn--primary" disabled={busy} onClick={() => persist({}, "Update projects", "Оновлено участь у проєктах")}>Зберегти</button>
          </>
        )}

        {tab === "Історія участі" && (
          <>
            <div className="adm-history-preview">
              {preview.cells.map((c) => <WaveMedal key={c.wave.id} number={c.wave.number} status={c.status} size={44} />)}
              <p className="adm-muted adm-small">{preview.phrases.join(" · ") || "Підтвердженої участі ще немає"}</p>
            </div>
            <div className="adm-quick">
              <span className="adm-muted adm-small">Швидко позначити як «Включено»:</span>
              {waves.map((w) => (
                <label key={w.id} className="adm-check"><input type="checkbox" checked={ms.find((x) => x.waveId === w.id)?.status === "included"} onChange={(e) => setWave(w.id, e.target.checked ? "included" : "")} /><span>№{w.number}</span></label>
              ))}
            </div>
            <table className="adm-table adm-table--plain">
              <thead><tr><th>Хвиля</th><th>Статус участі</th><th>Джерело</th><th>Публічна примітка</th></tr></thead>
              <tbody>
                {waves.map((w) => {
                  const x = ms.find((y) => y.waveId === w.id);
                  return (
                    <tr key={w.id}>
                      <td>{w.title}<span className="adm-sub">{w.periodLabel}</span></td>
                      <td><select className="adm-input" value={x?.status ?? ""} onChange={(e) => setWave(w.id, e.target.value as Membership["status"])}><option value="">Немає запису (невідомо)</option>{MEMBERSHIP_STATUS.map((s) => <option key={s} value={s}>{MS_LABEL[s]}</option>)}</select></td>
                      <td><input className="adm-input" value={x?.sourceReference ?? ""} disabled={!x} onChange={(e) => setMs((p) => p.map((y) => (y.waveId === w.id ? { ...y, sourceReference: e.target.value || null } : y)))} /></td>
                      <td><input className="adm-input" value={x?.publicNote ?? ""} disabled={!x} onChange={(e) => setMs((p) => p.map((y) => (y.waveId === w.id ? { ...y, publicNote: e.target.value || null } : y)))} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="adm-muted adm-small">Внутрішні коментарі та причини невключення в пілоті не зберігаються: репозиторій даних публічний. Для них потрібне закрите сховище.</p>
            <button type="button" className="btn btn--primary" disabled={busy} onClick={() => persist({}, "Update membership history", "Оновлено історію участі")}>Зберегти історію</button>
          </>
        )}
      </fieldset>
    </div>
  );
}
