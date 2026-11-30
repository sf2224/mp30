"use client";

import { useState } from "react";
import { Key, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { useAdmin } from "./store";
import { REPO } from "./github";

export function Login() {
  const { signIn, busy, error } = useAdmin();
  const [token, setToken] = useState("");
  const [remember, setRemember] = useState(true);
  return (
    <div className="adm-login">
      <form
        className="adm-login__card"
        onSubmit={(e) => { e.preventDefault(); if (token.trim()) void signIn(token, remember); }}
      >
        <span className="adm-login__icon"><Key size={24} aria-hidden /></span>
        <h1 className="display">Вхід до робочого простору</h1>
        <p className="adm-muted">
          Увійдіть особистим токеном GitHub із доступом лише до репозиторію <code>{REPO.owner}/{REPO.name}</code>. Записувати зміни можуть тільки облікові записи з правом запису в репозиторій і роллю в налаштуваннях доступу.
        </p>
        <label className="adm-field">
          <span>Токен доступу GitHub</span>
          <input type="password" autoComplete="off" spellCheck={false} value={token} onChange={(e) => setToken(e.target.value)} placeholder="github_pat_…" required />
        </label>
        <label className="adm-check">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span>Пам'ятати до закриття вкладки</span>
        </label>
        {error ? <p className="adm-error" role="alert">{error}</p> : null}
        <button className="btn btn--primary btn--lg" disabled={busy || !token.trim()}>{busy ? "Перевіряємо…" : "Увійти"}</button>
        <details className="adm-help">
          <summary>Як створити токен</summary>
          <ol>
            <li>GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token.</li>
            <li>Repository access: Only select repositories → <code>{REPO.owner}/{REPO.name}</code>.</li>
            <li>Permissions: Contents — Read and write; Actions — Read (щоб бачити статус публікації).</li>
            <li>Термін дії — не довше 90 днів. Для облікового запису GitHub має бути ввімкнена двофакторна автентифікація.</li>
          </ol>
          <a className="link" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Створити токен <ArrowUpRight size={12} aria-hidden style={{ display: "inline" }} /></a>
        </details>
        <p className="adm-muted adm-small">Токен не надсилається нікуди, крім api.github.com, і не зберігається після закриття вкладки.</p>
      </form>
    </div>
  );
}
