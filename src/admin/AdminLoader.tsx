"use client";

import dynamic from "next/dynamic";

const AdminApp = dynamic(() => import("./AdminApp"), { ssr: false, loading: () => <p className="adm-loading">Завантаження…</p> });

export function AdminLoader() {
  return <AdminApp />;
}
