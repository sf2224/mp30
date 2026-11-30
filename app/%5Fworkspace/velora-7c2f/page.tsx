import type { Metadata } from "next";
import { AdminLoader } from "@/admin/AdminLoader";
import "@/admin/admin.css";

// Not linked from the public site or sitemap. The URL is not a security measure:
// every write is authorised by GitHub against the user's token and repository permissions.
export const metadata: Metadata = { title: "Робочий простір", robots: { index: false, follow: false, nocache: true } };

export default function WorkspacePage() {
  return <AdminLoader />;
}
