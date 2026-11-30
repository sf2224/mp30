// Minimal GitHub REST client for the admin. Every write is authorised by GitHub itself:
// a token without push access to the repository cannot change anything.
export const REPO = { owner: process.env.NEXT_PUBLIC_REPO_OWNER || "sf2224", name: process.env.NEXT_PUBLIC_REPO_NAME || "mp30", branch: "main" };
const API = "https://api.github.com";

export class GitHubError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export class GitHub {
  constructor(private token: string) {}

  private async req<T>(path: string, init: RequestInit = {}, raw = false): Promise<T> {
    const res = await fetch(API + path, {
      ...init,
      cache: "no-store",
      headers: {
        Accept: raw ? "application/vnd.github.raw+json" : "application/vnd.github+json",
        Authorization: `Bearer ${this.token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
      },
    });
    if (!res.ok) {
      let msg = res.statusText;
      try { msg = (await res.json()).message || msg; } catch { /* empty */ }
      throw new GitHubError(res.status, msg);
    }
    return (raw ? await res.text() : res.status === 204 ? null : await res.json()) as T;
  }

  user() { return this.req<{ login: string; id: number; name: string | null; avatar_url: string }>("/user"); }
  repo() { return this.req<{ permissions?: { admin: boolean; push: boolean; pull: boolean }; private: boolean; html_url: string }>(`/repos/${REPO.owner}/${REPO.name}`); }

  async headSha(): Promise<string> {
    const r = await this.req<{ object: { sha: string } }>(`/repos/${REPO.owner}/${REPO.name}/git/ref/heads/${REPO.branch}`);
    return r.object.sha;
  }
  /** Reads a text file at a commit; raw media type allows files over 1 MB. */
  readText(path: string, ref: string) {
    return this.req<string>(`/repos/${REPO.owner}/${REPO.name}/contents/${path}?ref=${ref}`, {}, true);
  }
  async readJson<T>(path: string, ref: string): Promise<T> {
    return JSON.parse(await this.readText(path, ref)) as T;
  }

  /**
   * One atomic commit with any number of files. Fails with 409/422 if main moved since `baseSha`,
   * so two editors never silently overwrite each other.
   */
  async commit(baseSha: string, message: string, files: { path: string; content?: string; base64?: string; delete?: boolean }[]): Promise<string> {
    const base = await this.req<{ tree: { sha: string } }>(`/repos/${REPO.owner}/${REPO.name}/git/commits/${baseSha}`);
    const tree = [];
    for (const f of files) {
      if (f.delete) { tree.push({ path: f.path, mode: "100644", type: "blob", sha: null }); continue; }
      if (f.base64 !== undefined) {
        const blob = await this.req<{ sha: string }>(`/repos/${REPO.owner}/${REPO.name}/git/blobs`, { method: "POST", body: JSON.stringify({ content: f.base64, encoding: "base64" }) });
        tree.push({ path: f.path, mode: "100644", type: "blob", sha: blob.sha });
      } else {
        tree.push({ path: f.path, mode: "100644", type: "blob", content: f.content ?? "" });
      }
    }
    const t = await this.req<{ sha: string }>(`/repos/${REPO.owner}/${REPO.name}/git/trees`, { method: "POST", body: JSON.stringify({ base_tree: base.tree.sha, tree }) });
    const c = await this.req<{ sha: string }>(`/repos/${REPO.owner}/${REPO.name}/git/commits`, { method: "POST", body: JSON.stringify({ message, tree: t.sha, parents: [baseSha] }) });
    await this.req(`/repos/${REPO.owner}/${REPO.name}/git/refs/heads/${REPO.branch}`, { method: "PATCH", body: JSON.stringify({ sha: c.sha, force: false }) });
    return c.sha;
  }

  runs(sha?: string) {
    return this.req<{ workflow_runs: { id: number; name: string; status: string; conclusion: string | null; head_sha: string; html_url: string; created_at: string }[] }>(
      `/repos/${REPO.owner}/${REPO.name}/actions/runs?per_page=10${sha ? `&head_sha=${sha}` : ""}`,
    );
  }
  commits(path = "data") {
    return this.req<{ sha: string; html_url: string; commit: { message: string; author: { name: string; date: string } }; author: { login: string } | null }[]>(
      `/repos/${REPO.owner}/${REPO.name}/commits?path=${path}&per_page=20&sha=${REPO.branch}`,
    );
  }
}
