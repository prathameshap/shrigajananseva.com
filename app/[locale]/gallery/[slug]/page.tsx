import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { PageHeader } from "@/components/site/PageHeader";
import { PhotoGrid } from "@/components/gallery/PhotoGrid";
import { ButtonLink, Section } from "@/components/ui";
import { albums, driveSrc, getAlbum, photoAlt } from "@/lib/gallery";
import { getDictionary, locales, localePath, t, type Locale } from "@/lib/i18n";
import { crumbs, resolveLocale } from "@/lib/route";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    albums.map((album) => ({ locale, slug: album.slug })),
  );
}

type Params = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const album = getAlbum(slug);
  if (!album) return {};
  const locale = (locales as readonly string[]).includes(raw) ? (raw as Locale) : "en";
  const title = t(album.title, locale);
  return {
    title,
    description: `${album.photos.length} photographs from ${title} ${album.year} at Shri Gajanan Seva.`,
    alternates: { canonical: `/${locale}/gallery/${slug}` },
  };
}

export default async function AlbumPage({ params }: Params) {
  const { slug } = await params;
  const locale = await resolveLocale(params as unknown as Promise<{ locale: string }>);
  const album = getAlbum(slug);
  if (!album) notFound();

  const dict = getDictionary(locale);
  const title = t(album.title, locale);

  return (
    <>
      <PageHeader
        eyebrow={`${dict.nav.gallery} · ${album.year}`}
        title={title}
        description={dict.gallery.photoCount.replace("{count}", String(album.photos.length))}
        crumbs={crumbs(locale, ["nav.gallery", "/gallery"], [title, `/gallery/${album.slug}`])}
        breadcrumbLabel={dict.nav.breadcrumb}
        actions={
          <ButtonLink href={localePath(locale, "/gallery")} variant="secondary">
            <Icon.ChevronRight className="h-4 w-4 rotate-180" />
            {dict.nav.gallery}
          </ButtonLink>
        }
      />

      <Section tone="canvas">
        <PhotoGrid
          photos={album.photos.map((photo, index) => ({
            src: driveSrc(photo.id),
            alt: photo.caption
              ? t(photo.caption, locale)
              : photoAlt(album, index, title),
          }))}
          labels={{
            open: dict.gallery.openPhoto,
            close: dict.gallery.closePhoto,
            previous: dict.gallery.previousPhoto,
            next: dict.gallery.nextPhoto,
            counter: dict.gallery.counter,
          }}
        />

        <p className="mt-10 max-w-3xl text-sm text-muted">{dict.gallery.consentNote}</p>
      </Section>
    </>
  );
}
