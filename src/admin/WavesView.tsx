"use client";

import { useState } from "react";
import { Plus } from "@phosphor-icons/react/dist/ssr";
import { useAdmin } from "./store";
import { WAVE_STATUS, type Wave } from "@/lib/schema";
import { formatDate } from "@/lib/text";

export const WAVE_LABEL: Record<string, string> = { planned: "Запланована", monitoring: "Триває моніторинг", preparing: "Результати готуються", published: "Опублікована", archived: "Архівна" };

type Material = Wave["materials"][number];
/** One material per line: "2026-09-22 | Назва | https://…" (the date may be left empty). */
const materialsToText = (list: Material[]) => list.map((m) => `${m.date ?? ""} | ${m.title} | ${m.url}`).join("\n");
const kindOf = (title: string): Material["kind"] => (/заявк|вебінар/i.test(title) ? "call" : /методолог/i.test(title) ? "method" : /промоніт|оцінять/i.test(title) ? "progress" : "news");
function textToMaterials(text: string): Material[] {
  const out: Material[] = [];
  for (const line of text.split("\n")) {
    const [date = "", title = "", url = ""] = line.split("|").map((x) => x.trim());
    if (title && /^https?:\/\//.test(url)) out.push({ date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null, title, url, kind: kindOf(title) });
  }
  return out;
}

export function WavesView() {
  const { data, save, can, busy } = useAdmin();
  const [edit, setEdit] = useState<Wave | null>(null);
  if (!data) return null;
  const waves = [...data.waves.waves].sort((a, b) => b.number - a.number);
  const counts = (id: string) => data.memberships.filter((m) => m.waveId === id && m.projectType === "recommended_map" && m.status === "included" && m.sourceReference !== "Демонстраційні дані").length;
  const admin = can("publishWave");

  const startNew = () => {
    const n = Math.max(...data.waves.waves.map((w) => w.number)) + 1;
    const existing = data.waves.waves.find((w) => w.number === n);
    setEdit(existing ?? { id: `wave-${n}`, number: n, title: `Хвиля №${n}`, periodLabel: "", year: new Date().getFullYear(), periodStart: null, periodEnd: null, publishedAt: null, publishedAtPrecision: "day", officialCount: null, methodologyVersionId: null, status: "planned", sourceUrl: null, notes: null, materials: [] });
  };
  const persist = async (w: Wave) => {
    if (w.status === "published" && data.waves.waves.find((x) => x.id === w.id)?.status !== "published") {
      alert("Публікація хвилі виконується в розділі «Результати хвилі», щоб Мапа оновилася одночасно з результатами.");
      return;
    }
    const exists = data.waves.waves.some((x) => x.id === w.id);
    const ok = await save({ waves: { ...data.waves, waves: exists ? data.waves.waves.map((x) => (x.id === w.id ? w : x)) : [...data.waves.waves, w] } }, `${exists ? "Update" : "Create"} wave ${w.number}`, [{ action: exists ? "update" : "create", entityType: "wave", entityId: w.id, summary: `${exists ? "Оновлено" : "Створено"} хвилю: ${w.title}` }]);
    if (ok) setEdit(null);
  };

  return (
    <div className="adm-page">
      <header className="adm-page__head adm-page__head--row">
        <div>
          <h1 className="display">Хвилі моніторингу</h1>
          <p className="adm-muted">Актуальна хвиля визначається тут, а не в коді: зараз це {data.waves.waves.find((w) => w.id === data.waves.currentWaveId)?.title}</p>
        </div>
        {admin ? <button type="button" className="btn btn--primary" onClick={startNew}><Plus size={16} aria-hidden /> Нова хвиля</button> : null}
      </header>
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead><tr><th>Хвиля</th><th>Період</th><th>Статус</th><th>Опубліковано</th><th>Офіційно</th><th>У базі</th><th /></tr></thead>
          <tbody>
            {waves.map((w) => (
              <tr key={w.id}>
                <td><span className="adm-name">{w.title}</span>{w.id === data.waves.currentWaveId ? <span className="adm-sub">актуальна</span> : null}</td>
                <td>{w.periodLabel}</td>
                <td><span className={`adm-pill adm-pill--w-${w.status}`}>{WAVE_LABEL[w.status]}</span></td>
                <td>{formatDate(w.publishedAt, w.publishedAtPrecision)}</td>
                <td className="num">{w.officialCount ?? "—"}</td>
                <td className="num">{counts(w.id) || "—"}</td>
                <td>{admin ? <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEdit(structuredClone(w))}>Змінити</button> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="adm-muted adm-small">«У базі» — кількість підтверджених записів участі. Для хвиль 1–5 історичні дані ще не імпортовані.</p>

      {edit ? (
        <section className="adm-card adm-form" aria-label="Редагування хвилі">
          <h2>{edit.title}</h2>
          <div className="adm-row">
            <label className="adm-field"><span>Номер</span><input type="number" value={edit.number} onChange={(e) => setEdit({ ...edit, number: +e.target.value })} /></label>
            <label className="adm-field adm-field--grow"><span>Назва</span><input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></label>
            <label className="adm-field"><span>Рік</span><input type="number" value={edit.year} onChange={(e) => setEdit({ ...edit, year: +e.target.value })} /></label>
            <label className="adm-field adm-field--grow"><span>Назва періоду</span><input value={edit.periodLabel} placeholder="I півріччя 2027" onChange={(e) => setEdit({ ...edit, periodLabel: e.target.value })} /></label>
          </div>
          <div className="adm-row">
            <label className="adm-field"><span>Початок моніторингу</span><input type="date" value={edit.periodStart ?? ""} onChange={(e) => setEdit({ ...edit, periodStart: e.target.value || null })} /></label>
            <label className="adm-field"><span>Завершення</span><input type="date" value={edit.periodEnd ?? ""} onChange={(e) => setEdit({ ...edit, periodEnd: e.target.value || null })} /></label>
            <label className="adm-field"><span>Публікація результатів</span><input type="date" value={edit.publishedAt ?? ""} onChange={(e) => setEdit({ ...edit, publishedAt: e.target.value || null, publishedAtPrecision: "day" })} /></label>
            <label className="adm-field"><span>Методологія</span><select value={edit.methodologyVersionId ?? ""} onChange={(e) => setEdit({ ...edit, methodologyVersionId: e.target.value || null })}><option value="">—</option><option value="m-14">14 індикаторів</option><option value="m-15">15 індикаторів</option></select></label>
          </div>
          <div className="adm-row">
            <label className="adm-field adm-field--grow"><span>Посилання на офіційні результати</span><input value={edit.sourceUrl ?? ""} onChange={(e) => setEdit({ ...edit, sourceUrl: e.target.value || null })} /></label>
            <label className="adm-field"><span>Офіційна кількість</span><input type="number" value={edit.officialCount ?? ""} onChange={(e) => setEdit({ ...edit, officialCount: e.target.value ? +e.target.value : null })} /></label>
            <label className="adm-field"><span>Статус</span><select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as Wave["status"] })}>{WAVE_STATUS.map((s) => <option key={s} value={s}>{WAVE_LABEL[s]}</option>)}</select></label>
          </div>
          <label className="adm-field adm-field--grow"><span>Інші матеріали ІМІ про хвилю: один рядок — «дата | назва | посилання», дату можна лишити порожньою</span>
            <textarea rows={5} defaultValue={materialsToText(edit.materials ?? [])} key={edit.id} onBlur={(e) => setEdit({ ...edit, materials: textToMaterials(e.target.value) })} placeholder="2026-09-22 | ІМІ та ДМ промоніторять 362 редакції | https://imi.org.ua/news/…" />
          </label>
          <div className="adm-actions">
            <button type="button" className="btn btn--primary" disabled={busy || !edit.title} onClick={() => persist(edit)}>Зберегти</button>
            <button type="button" className="btn btn--ghost" onClick={() => setEdit(null)}>Скасувати</button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
