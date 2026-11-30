"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { GitHub, GitHubError, REPO } from "./github";
import { AssessmentSchema, MediaSchema, MembershipSchema, RegionSchema, WavesFileSchema, WhiteListFileSchema, type Assessment, type Media, type Membership, type Region, type Wave, type WhiteListFile } from "@/lib/schema";

export type Role = "administrator" | "editor" | "reviewer";
export type AuditEntry = { id: string; at: string; actor: string; action: string; entityType: string; entityId: string; summary: string };
export type Config = Record<string, unknown> & { admins: { github: string; role: Role }[]; historicalProfilesPublic: boolean; whiteListLayerEnabled: boolean };

export type Data = {
  media: Media[];
  memberships: Membership[];
  assessments: Assessment[];
  waves: { currentWaveId: string; waves: Wave[] };
  whitelist: WhiteListFile;
  regions: Region[];
  config: Config;
  audit: AuditEntry[];
};

const FILES = {
  media: "data/media.json",
  memberships: "data/memberships.json",
  assessments: "data/assessments.json",
  waves: "data/waves.json",
  whitelist: "data/whitelist.json",
  regions: "data/regions.json",
  config: "data/config.json",
  audit: "data/audit-log.json",
} as const;
export type FileKey = keyof typeof FILES;

const TOKEN_KEY = "vlr.session";

type Session = { gh: GitHub; login: string; avatar: string; role: Role | null; canPush: boolean };
type Ctx = {
  session: Session | null;
  data: Data | null;
  head: string | null;
  error: string | null;
  busy: boolean;
  lastCommit: string | null;
  signIn: (token: string, remember: boolean) => Promise<void>;
  signOut: () => void;
  reload: () => Promise<void>;
  /** Writes the given parts of the dataset in one commit and appends audit entries. */
  save: (parts: Partial<Omit<Data, "audit" | "regions">>, message: string, audit: Omit<AuditEntry, "id" | "at" | "actor">[], extraFiles?: { path: string; base64?: string; content?: string; delete?: boolean }[]) => Promise<boolean>;
  can: (action: "edit" | "approve" | "publishWave" | "manageAccess" | "delete") => boolean;
};

const AdminCtx = createContext<Ctx | null>(null);
export const useAdmin = () => useContext(AdminCtx)!;

const PERMS: Record<Role, string[]> = {
  administrator: ["edit", "approve", "publishWave", "manageAccess", "delete"],
  editor: ["edit"],
  reviewer: ["approve"],
};

function parse<T>(schema: z.ZodType<T>, v: unknown, name: string): T {
  const r = schema.safeParse(v);
  if (!r.success) throw new Error(`${name}: ${r.error.issues.slice(0, 3).map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
  return r.data;
}

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [data, setData] = useState<Data | null>(null);
  const [head, setHead] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [lastCommit, setLastCommit] = useState<string | null>(null);

  const load = useCallback(async (gh: GitHub) => {
    const sha = await gh.headSha();
    const [media, memberships, assessments, waves, whitelist, regions, config, audit] = await Promise.all([
      gh.readJson(FILES.media, sha), gh.readJson(FILES.memberships, sha), gh.readJson(FILES.assessments, sha), gh.readJson(FILES.waves, sha),
      gh.readJson(FILES.whitelist, sha), gh.readJson(FILES.regions, sha), gh.readJson<Config>(FILES.config, sha), gh.readJson<AuditEntry[]>(FILES.audit, sha).catch(() => []),
    ]);
    setData({
      media: parse(z.array(MediaSchema), media, "media.json"),
      memberships: parse(z.array(MembershipSchema), memberships, "memberships.json"),
      assessments: parse(z.array(AssessmentSchema), assessments, "assessments.json"),
      waves: parse(WavesFileSchema, waves, "waves.json"),
      whitelist: parse(WhiteListFileSchema, whitelist, "whitelist.json"),
      regions: parse(z.array(RegionSchema), regions, "regions.json"),
      config,
      audit,
    });
    setHead(sha);
    return config;
  }, []);

  const signIn = useCallback(async (token: string, remember: boolean) => {
    setBusy(true); setError(null);
    try {
      const gh = new GitHub(token.trim());
      const user = await gh.user();
      const repo = await gh.repo();
      const canPush = !!repo.permissions?.push;
      const config = await load(gh);
      const role = (config.admins.find((a) => a.github.toLowerCase() === user.login.toLowerCase())?.role ?? null) as Role | null;
      if (remember) sessionStorage.setItem(TOKEN_KEY, token.trim());
      setSession({ gh, login: user.login, avatar: user.avatar_url, role, canPush });
    } catch (e) {
      const msg = e instanceof GitHubError && e.status === 401 ? "Токен недійсний або прострочений" : e instanceof Error ? e.message : String(e);
      setError(msg);
      sessionStorage.removeItem(TOKEN_KEY);
    } finally { setBusy(false); }
  }, [load]);

  useEffect(() => {
    const t = sessionStorage.getItem(TOKEN_KEY);
    if (t) void signIn(t, true);
  }, [signIn]);

  const signOut = useCallback(() => { sessionStorage.removeItem(TOKEN_KEY); setSession(null); setData(null); setHead(null); }, []);
  const reload = useCallback(async () => { if (session) { setBusy(true); try { await load(session.gh); setError(null); } catch (e) { setError(String(e)); } finally { setBusy(false); } } }, [session, load]);

  const can = useCallback<Ctx["can"]>((a) => !!session?.canPush && !!session.role && PERMS[session.role].includes(a), [session]);

  const save = useCallback<Ctx["save"]>(async (parts, message, audit, extraFiles = []) => {
    if (!session || !data || !head) return false;
    if (!session.canPush || !session.role) { setError("Недостатньо прав для запису"); return false; }
    setBusy(true); setError(null);
    try {
      // Validate before writing
      const next: Data = { ...data, ...parts } as Data;
      parse(z.array(MediaSchema), next.media, "media");
      parse(z.array(MembershipSchema), next.memberships, "memberships");
      parse(z.array(AssessmentSchema), next.assessments, "assessments");
      parse(WavesFileSchema, next.waves, "waves");
      parse(WhiteListFileSchema, next.whitelist, "whitelist");
      const keys = new Set<string>();
      for (const m of next.memberships) { const k = `${m.mediaId}|${m.waveId}|${m.projectType}`; if (keys.has(k)) throw new Error("Дубль запису участі: " + k); keys.add(k); }
      const slugs = new Set<string>();
      for (const m of next.media) { if (slugs.has(m.slug)) throw new Error("Slug уже використовується: " + m.slug); slugs.add(m.slug); }

      const now = new Date().toISOString();
      const entries = audit.map((a, i) => ({ ...a, id: `${Date.now().toString(36)}-${i}`, at: now, actor: session.login }));
      next.audit = [...entries, ...data.audit].slice(0, 3000);
      const files = (Object.keys(parts) as FileKey[]).map((k) => ({ path: FILES[k], content: JSON.stringify(next[k], null, 1) + "\n" }));
      files.push({ path: FILES.audit, content: JSON.stringify(next.audit, null, 1) + "\n" });
      const sha = await session.gh.commit(head, `${message}\n\nActor: ${session.login}`, [...files, ...extraFiles]);
      setData(next); setHead(sha); setLastCommit(sha);
      return true;
    } catch (e) {
      if (e instanceof GitHubError && (e.status === 409 || e.status === 422)) setError("Дані в репозиторії змінилися після завантаження. Оновіть дані й повторіть зміну.");
      else setError(e instanceof Error ? e.message : String(e));
      return false;
    } finally { setBusy(false); }
  }, [session, data, head]);

  const value = useMemo(() => ({ session, data, head, error, busy, lastCommit, signIn, signOut, reload, save, can }), [session, data, head, error, busy, lastCommit, signIn, signOut, reload, save, can]);
  return <AdminCtx.Provider value={value}>{children}</AdminCtx.Provider>;
}

export const repoUrl = `https://github.com/${REPO.owner}/${REPO.name}`;
