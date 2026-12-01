import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { ProfileBody } from "@/components/media/ProfileBody";
import { assessmentOf, getMedia, isWhiteList, membershipsOf, regionById, site } from "@/lib/site";
import { profileContext } from "@/lib/profile";
import { MEDIA_TYPE_LABEL } from "@/lib/text";

export const dynamicParams = false;

export function generateStaticParams() {
  return site.media.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const m = getMedia(slug);
  if (!m) return {};
  const region = m.primaryRegionId ? regionById.get(m.primaryRegionId)?.name : null;
  return { title: m.name, description: `${m.name}: ${MEDIA_TYPE_LABEL[m.mediaType].toLowerCase()}${region ? `, ${region}` : ""}. Профіль на Мапі рекомендованих медіа.` };
}

export default async function MediaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = getMedia(slug);
  if (!m) notFound();
  const region = m.primaryRegionId ? regionById.get(m.primaryRegionId) : undefined;
  return (
    <div className="media-page">
      <nav className="crumbs" aria-label="Навігаційний ланцюжок">
        <Link href={region && m.coverage !== "national" ? `/map/?region=${region.id}` : "/map/"} className="btn-line btn-line--sm">
          <ArrowLeft size={16} weight="bold" aria-hidden /> {region && m.coverage !== "national" ? region.name : "Мапа"}
        </Link>
      </nav>
      <ProfileBody
        asPage
        headingId="media-h"
        ctx={profileContext()}
        data={{ media: m, memberships: membershipsOf(m.id), assessment: assessmentOf(m.id), whiteList: isWhiteList(m.id) }}
      />
    </div>
  );
}
