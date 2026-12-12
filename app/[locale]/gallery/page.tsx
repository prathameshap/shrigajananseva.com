import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { PageHeader } from "@/components/site/PageHeader";
import { Badge, ButtonLink, Card, Section } from "@/components/ui";
import { albums, driveSrc, totalPhotos } from "@/lib/gallery";
import { getDictionary, localePath, t } from "@/lib/i18n";
import { crumbs, localeStaticParams, resolveLocale, type LocaleParams } from "@/lib/route";

export const generateStaticParams = localeStaticParams;

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);
  return {
    title: dict.nav.gallery,
    description:
      "Photographs from utsav and seva at Shri Gajanan Seva, Bay Area — Guru Pournima, Amba Mahotsav and more.",
  };
}

export default async function GalleryIndexPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);

  return (
    <>
      <PageHeader
        eyebrow={dict.nav.library}
        title={dict.nav.gallery}
        description={dict.gallery.intro}
        crumbs={crumbs(locale, ["nav.gallery", "/gallery"])}
        breadcrumbLabel={dict.nav.breadcrumb}
        actions={
          <ButtonLink href={localePath(locale, "/library/videos")} variant="secondary">
            <Icon.Video className="h-5 w-5" />
            {dict.navGroups.videos}
          </ButtonLink>
        }
      />

      <Section tone="canvas">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {albums.map((album) => {
            const cover = album.photos[0];
            const href = localePath(locale, `/gallery/${album.slug}`);
            return (
              <Card key={album.slug} as="article" interactive className="overflow-hidden">
                <Link href={href} className="block">
                  {cover ? (
                    <span className="relative block aspect-[4/3] bg-surface-raised">
                      <Image
                        src={driveSrc(cover.id, 800)}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
                    </span>
                  ) : null}
                  <span className="block p-6">
                    <Badge tone="neutral">{album.year}</Badge>
                    <span className="mt-3 block font-display text-xl text-heading">
                      {t(album.title, locale)}
                    </span>
                    <span className="mt-1 block text-sm text-muted">
                      {dict.gallery.photoCount.replace(
                        "{count}",
                        String(album.photos.length),
                      )}
                    </span>
                  </span>
                </Link>
              </Card>
            );
          })}
        </div>

        <p className="mt-10 max-w-3xl text-sm text-muted">{dict.gallery.consentNote}</p>
        <p className="mt-2 text-sm text-muted">
          {dict.gallery.totalNote.replace("{count}", String(totalPhotos()))}
        </p>
      </Section>
    </>
  );
}
