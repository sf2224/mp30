"use client";

import { useState } from "react";
import { DownloadSimple, UploadSimple } from "@phosphor-icons/react/dist/ssr";
import { useAdmin } from "./store";
import { download, parseCsv, toCsv } from "./csv";
import { MediaSchema, MEDIA_TYPES, type Media } from "@/lib/schema";
import { domainOf, normalize, slugify } from "@/lib/text";

type Row = { line: number; media: Media | null; errors: string[]; duplicateOf: string | null; isUpdate: boolean };

const COLUMNS = ["id", "slug", "name", "alternativeNames", "mediaType", "coverage", "primaryRegionId", "locality", "foundedYear", "websiteUrl", "description", "publicationStatus", "mapStatus"];

export function ImportExport() {
  const { data, save, can, busy } = useAdmin();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [fileName, setFileName] = useState("");
  if (!data) return null;

  const analyse = (records: Record<string, unknown>[]) => {
    const bySlug = new Map(data.media.map((m) => [m.slug, m]));
    const byId = new Map(data.media.map((m) => [m.id, m]));
    const byDomain = new Map(data.media.filter((m) => m.websiteUrl).map((m) => [domainOf(m.websiteUrl), m]));
    const byName = new Map(data.media.map((m) => [normalize(m.name), m]));
    const regions = new Set(data.regions.map((r) => r.id));
    const now = new Date().toISOString();
    const seen = new Set<string>();
    return records.map((r, i): Row => {
      const errors: string[] = [];
      const str = (k: string) => (r[k] == null || r[k] === "" ? null : String(r[k]).trim());
      const name = str("name");
      if (!name) errors.push("немає назви");
      const existing = (str("id") && byId.get(str("id")!)) || (str("slug") && bySlug.get(str("slug")!)) || null;
      const slug = str("slug") || slugify(name ?? "");
      const type = (str("mediaType") ?? "online") as Media["mediaType"];
      if (!MEDIA_TYPES.includes(type)) errors.push(`невідомий тип «${type}»`);
      const region = str("primaryRegionId");
      if (region && !regions.has(region)) errors.push(`невідома область «${region}»`);
      const website = str("websiteUrl");
      const candidate: Media = {
        ...(existing ?? {}),
        id: existing?.id ?? "m-" + slug, sourceId: existing?.sourceId ?? null, slug: existing?.slug ?? slug, name: name ?? "",
        alternativeNames: str("alternativeNames")?.split(/[;|]/).map((s) => s.trim()).filter(Boolean) ?? existing?.alternativeNames ?? [],
        description: str("description") ?? existing?.description ?? null, websiteUrl: website ? (/^https?:/.test(website) ? website : "https://" + website) : existing?.websiteUrl ?? null,
        logo: existing?.logo ?? null, cover: existing?.cover ?? null, mediaType: type, coverage: (str("coverage") as Media["coverage"]) ?? existing?.coverage ?? null,
        primaryRegionId: region ?? existing?.primaryRegionId ?? null, locality: str("locality") ?? existing?.locality ?? null,
        foundedYear: str("foundedYear") && /^\d{4}$/.test(str("foundedYear")!) ? +str("foundedYear")! : existing?.foundedYear ?? null,
        editorialPolicyUrl: existing?.editorialPolicyUrl ?? null, ownershipInfoUrl: existing?.ownershipInfoUrl ?? null, contactsUrl: existing?.contactsUrl ?? null,
        advertisingPolicyUrl: existing?.advertisingPolicyUrl ?? null, correctionsPolicyUrl: existing?.correctionsPolicyUrl ?? null, publicSocialLinks: existing?.publicSocialLinks ?? [],
        sourceUrl: existing?.sourceUrl ?? null, sourceAddedAt: existing?.sourceAddedAt ?? now.slice(0, 10), createdAt: existing?.createdAt ?? now, updatedAt: now,
        // Imports never publish on their own: new records arrive as drafts
        publicationStatus: existing?.publicationStatus ?? "draft", mapStatus: existing?.mapStatus ?? "pending_review",
      };
      const v = MediaSchema.safeParse(candidate);
      if (!v.success) errors.push(...v.error.issues.slice(0, 3).map((x) => `${x.path.join(".")}: ${x.message}`));
      let duplicateOf: string | null = null;
      if (!existing) {
        const d = website ? byDomain.get(domainOf(candidate.websiteUrl)) : undefined;
        const n = byName.get(normalize(candidate.name));
        duplicateOf = (d ?? n)?.name ?? null;
      }
      if (seen.has(candidate.slug)) errors.push("повтор у файлі");
      seen.add(candidate.slug);
      return { line: i + 2, media: errors.length ? null : candidate, errors, duplicateOf, isUpdate: !!existing };
    });
  };

  const onFile = async (f: File) => {
    setFileName(f.name);
    const text = await f.text();
    try {
      const recs = f.name.toLowerCase().endsWith(".json") ? JSON.parse(text) : parseCsv(text);
      if (!Array.isArray(recs)) throw new Error("очікується масив записів");
      setRows(analyse(recs));
    } catch (e) { setRows([{ line: 0, media: null, errors: ["Файл не прочитано: " + String(e)], duplicateOf: null, isUpdate: false }]); }
  };

  const apply = async () => {
    if (!rows) return;
    const ok = rows.filter((r) => r.media && !r.duplicateOf) as (Row & { media: Media })[];
    const map = new Map(data.media.map((m) => [m.id, m]));
    for (const r of ok) map.set(r.media.id, r.media);
    const created = ok.filter((r) => !r.isUpdate).length;
    const done = await save({ media: [...map.values()] }, `Import media: ${ok.length} records`, [{ action: "import", entityType: "media", entityId: fileName, summary: `Імпорт ${fileName}: ${created} нових чернеток, ${ok.length - created} оновлень` }]);
    if (done) setRows(null);
  };

  const pub = data.media.filter((m) => m.publicationStatus === "published" && m.mapStatus === "active");
  const stamp = new Date().toISOString().slice(0, 10);
  const valid = rows?.filter((r) => r.media && !r.duplicateOf).length ?? 0;

  return (
    <div className="adm-page">
      <header className="adm-page__head"><h1 className="display">Імпорт і експорт</h1></header>
      <div className="adm-grid">
        <section className="adm-card">
          <h2>Експорт</h2>
          <div className="adm-actions adm-actions--col">
            <button type="button" className="btn btn--secondary" onClick={() => download(`public-media-${stamp}.csv`, toCsv(pub as unknown as Record<string, unknown>[], COLUMNS.filter((c) => !["publicationStatus"].includes(c))), "text/csv")}><DownloadSimple size={16} aria-hidden /> Публічна база, CSV ({pub.length})</button>
            <button type="button" className="btn btn--secondary" onClick={() => download(`public-media-${stamp}.json`, JSON.stringify(pub, null, 1), "application/json")}><DownloadSimple size={16} aria-hidden /> Публічна база, JSON</button>
            {can("manageAccess") ? <button type="button" className="btn btn--secondary" onClick={() => download(`backup-${stamp}.json`, JSON.stringify({ exportedAt: new Date().toISOString(), ...data }, null, 1), "application/json")}><DownloadSimple size={16} aria-hidden /> Резервна копія всіх даних</button> : null}
          </div>
          <p className="adm-muted adm-small">Кожна зміна також зберігається в історії репозиторію, тож будь-який попередній стан можна відновити.</p>
        </section>
        <section className="adm-card">
          <h2>Імпорт медіа</h2>
          <p className="adm-muted adm-small">CSV або JSON. Колонки: {COLUMNS.join(", ")}. Нові записи створюються як чернетки, існуючі (за id або slug) оновлюються. Можливі дублікати за доменом або назвою пропускаються.</p>
          {can("edit") ? <label className="btn btn--secondary"><UploadSimple size={16} aria-hidden /> Обрати файл<input type="file" accept=".csv,.json" hidden onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} /></label> : null}
        </section>
      </div>
      {rows ? (
        <section className="adm-card">
          <h2>Перевірка: {fileName}</h2>
          <p className="adm-muted">Готово до імпорту: {valid}. З помилками: {rows.filter((r) => !r.media).length}. Можливі дублікати: {rows.filter((r) => r.duplicateOf).length}.</p>
          <div className="adm-table-wrap">
            <table className="adm-table adm-table--plain">
              <thead><tr><th>Рядок</th><th>Назва</th><th>Дія</th><th>Повідомлення</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.line} className={r.errors.length ? "is-error" : r.duplicateOf ? "is-warn" : undefined}>
                    <td className="num">{r.line}</td>
                    <td>{r.media?.name ?? "—"}</td>
                    <td>{r.errors.length ? "Пропуск" : r.duplicateOf ? "Пропуск" : r.isUpdate ? "Оновлення" : "Нова чернетка"}</td>
                    <td>{r.errors.join("; ") || (r.duplicateOf ? `Схоже на «${r.duplicateOf}»` : "")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="adm-actions">
            <button type="button" className="btn btn--primary" disabled={busy || !valid} onClick={apply}>Імпортувати {valid}</button>
            <button type="button" className="btn btn--ghost" onClick={() => setRows(null)}>Скасувати</button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
