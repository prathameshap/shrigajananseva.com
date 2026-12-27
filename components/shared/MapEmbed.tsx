import { Icon } from "@/components/icons";
import { ButtonLink } from "@/components/ui";
import { site } from "@/lib/content";
import { getDictionary, type Locale } from "@/lib/i18n";

/** Location map embedded from Google Maps; the public embed needs no API key. */
export function MapEmbed({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const { mapQuery } = site.address;
  const embedParams = new URLSearchParams({
    q: mapQuery,
    z: "16",
    hl: locale,
    output: "embed",
  });
  const embedUrl = `https://www.google.com/maps?${embedParams.toString()}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery)}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-card border border-hairline bg-surface-raised shadow-soft">
        <iframe
          src={embedUrl}
          title={dict.visit.mapLabel}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="location-map h-80 w-full border-0 sm:h-96"
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <ButtonLink href={directionsUrl} external variant="primary">
          <Icon.MapPin className="h-4 w-4" />
          {dict.visit.getDirections}
        </ButtonLink>
        <ButtonLink href={mapUrl} external variant="secondary">
          {locale === "mr" ? "Google Maps मध्ये उघडा" : "Open in Google Maps"}
        </ButtonLink>
      </div>
    </div>
  );
}
