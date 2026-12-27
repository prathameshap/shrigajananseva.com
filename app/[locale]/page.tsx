import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Icon } from "@/components/icons";
import {
  Badge,
  ButtonLink,
  Card,
  Placeholder,
  Section,
  SectionHeader,
  Stat,
  Torana,
} from "@/components/ui";
import { TodayPanel } from "@/components/home/TodayPanel";
import { Shrine } from "@/components/home/Shrine";
import { ConnectStrip } from "@/components/shared/ConnectStrip";
import { LibraryCard } from "@/components/shared/LibraryCard";
import { Countdown } from "@/components/shared/LocalTime";
import { OccasionDate } from "@/components/shared/OccasionDate";
import { OccasionCard } from "@/components/shared/OccasionCard";
import { NewsletterForm } from "@/components/forms/NewsletterForm";

import {
  dailySeva,
  featuredLibrary,
  funds,
  nextOccasion,
  site,
  upcomingOccasions,
  visit,
} from "@/lib/content";
import { driveSrc, heroPhoto } from "@/lib/gallery";
import { getDictionary, isLocale, localePath, t, type Locale } from "@/lib/i18n";

export const revalidate = 3600;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const hero = heroPhoto();

  const next = nextOccasion();
  const upcoming = upcomingOccasions(new Date(), 3).filter((item) => item.slug !== next?.slug);
  const featured = featuredLibrary().slice(0, 3);
  const impact = visit.impact;
  const hasImpactNumbers = impact?.stats.some((stat) => stat.value != null);
  const mr = locale === "mr";
  const today = {
    locale,
    mandirTimezone: site.timezone,
    scheduleHref: localePath(locale, "/daily-seva"),
    slots: dailySeva.schedule.map((slot) => ({
      slug: slot.slug,
      time: slot.time,
      durationMinutes: slot.durationMinutes,
      title: t(slot.title, locale),
      mode: slot.mode,
    })),
    labels: {
      todayTitle: dict.home.todaySchedule,
      liveNow: dict.home.liveNow,
      liveNowBody: dict.home.liveNowBody,
      joinZoom: dict.dailySeva.joinZoom,
      nextUp: dict.dailySeva.nextUp,
      inProgress: dict.dailySeva.inProgress,
      concluded: dict.dailySeva.concluded,
      online: dict.dailySeva.online,
      inPerson: dict.dailySeva.inPerson,
      timezoneNote: dict.common.timezoneNote,
      viewFullSchedule: dict.dailySeva.scheduleTitle,
      zoomUnavailable: mr ? "यजमानाची प्रतीक्षा" : "Waiting for the host",
    },
  };

  return (
    <div className="home">
      <section className="welcome">
        <div className="welcome-main">
          <div className="welcome-copy">
            <p className="mantra" lang="mr">॥ {dailySeva.namJaap.mantra} ॥</p>
            <h1>{mr ? "श्री गजानन" : "Shri Gajanan"}{" "}
              <em>{mr ? "सेवा" : "Seva"}</em>
            </h1>
            <p className="welcome-intro">{mr
              ? "शेगावच्या श्री गजानन महाराजांच्या शिकवणीतून प्रेरित, निःस्वार्थ सेवेसाठी एकत्र आलेला बे एरियातील भक्तपरिवार."
              : dict.home.heroSubtitle}</p>
            <div className="welcome-actions">
              <ButtonLink href={localePath(locale, "/visit")}>
                <Icon.MapPin className="size-5" />{dict.home.heroPrimaryCta}
              </ButtonLink>
              <ButtonLink href={today.scheduleHref} variant="secondary">
                <Icon.Lotus className="size-5" />{dict.nav.dailySeva}
              </ButtonLink>
            </div>
          </div>
          <Shrine label={mr ? "श्री गजानन महाराज, सॅन होजे मंदिर" : "Shri Gajanan Maharaj at the San Jose mandir"} />
        </div>
        <div className="quick-links">
          <TodayPanel {...today} compact />
          <Link href={localePath(locale, next ? `/occasions/${next.slug}` : "/occasions")}>
            <Icon.Calendar className="quick-icon" />
            <span>
              <strong>{next ? dict.home.nextOccasion : dict.nav.occasions}</strong>
              <span>{next ? t(next.title, locale) : dict.common.viewAll}</span>
            </span>
            <Icon.ChevronRight className="size-5" />
          </Link>
          <Link href={localePath(locale, "/visit")}>
            <Icon.MapPin className="quick-icon" />
            <span>
              <strong>{dict.visit.title}</strong>
              <span>{site.address.street}, {site.address.locality}</span>
            </span>
            <Icon.ChevronRight className="size-5" />
          </Link>
        </div>
      </section>

      <div className="explore">
        <details name="explore">
          <summary><Icon.Clock />{dict.home.todaySchedule}<Icon.ChevronDown /></summary>
          <Section tone="canvas">
            <TodayPanel {...today} />
          </Section>
        </details>
        <details name="explore">
          <summary><Icon.Calendar />{dict.home.upcomingTitle}<Icon.ChevronDown /></summary>
          <Section tone="raised">
            <SectionHeader
              eyebrow={dict.nav.occasions}
              title={dict.home.upcomingTitle}
              description={dict.home.upcomingBody}
              action={
                <ButtonLink href={localePath(locale, "/occasions")} variant="secondary">
                  {dict.common.viewAll}
                  <Icon.ArrowRight className="h-4 w-4" />
                </ButtonLink>
              }
            />
            <div className="grid gap-6 md:grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))]">
              {next && (
                <Card className="h-full p-7 shadow-lift">
                  <Torana className="mb-5 -mt-1" />
                  <p className="text-sm font-bold tracking-[0.16em] text-accent uppercase">
                    {dict.home.nextOccasion}
                  </p>
                  <h2 className="mt-2 text-2xl">{t(next.title, locale)}</h2>

                  <p className="mt-3 flex flex-wrap items-center gap-2 font-semibold text-heading">
                    <Icon.Calendar className="h-5 w-5 text-gold-500" />
                    <OccasionDate
                      occasion={next}
                      locale={locale}
                      serverZone={site.timezone}
                      mode="datetime"
                    />
                  </p>
                  <Countdown
                    iso={next.start}
                    locale={locale}
                    className="mt-1 block text-accent"
                  />
                  {!next.dateConfirmed ? (
                    <p className="mt-2 text-sm text-muted italic">
                      {mr ? "तारीख निश्चित व्हायची आहे. अधिक माहितीसाठी उत्सवाचे पृष्ठ पहा." :
                        "Date to be confirmed — see the occasion page for details."}
                    </p>
                  ) : null}

                  <p className="mt-4 text-muted">{t(next.summary, locale)}</p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <ButtonLink href={localePath(locale, `/occasions/${next.slug}`)}>
                      {next.rsvpOpen ? dict.occasions.rsvp : dict.common.learnMore}
                    </ButtonLink>
                  </div>
                </Card>
              )}
              {upcoming.map((occasion) => (
                <OccasionCard key={occasion.slug} occasion={occasion} locale={locale} />
              ))}
            </div>
          </Section>
        </details>
      <details name="explore">
        <summary><Icon.MapPin />{dict.visit.firstVisit}<Icon.ChevronDown /></summary>
      <Section tone="canvas">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeader
              eyebrow={dict.nav.visit}
              title={dict.home.welcomeTitle}
              description={dict.home.welcomeBody}
            />
            <p className="-mt-4 text-muted">{t(visit.firstVisit.intro, locale)}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href={localePath(locale, "/visit")}>
                {dict.visit.firstVisit}
              </ButtonLink>
              <ButtonLink href={localePath(locale, "/visit#accessibility")} variant="secondary">
                {dict.visit.accessibility}
              </ButtonLink>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ol className="flex flex-col gap-4">
              {visit.firstVisit.steps.slice(0, 4).map((step, index) => (
                <li key={step.title.en}>
                  <Card className="flex gap-5 p-5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-saffron-600 font-display text-lg text-sandal-50">
                      {index + 1}
                    </span>
                    <span>
                      <span className="block font-semibold text-heading">
                        {t(step.title, locale)}
                      </span>
                      <span className="mt-1 block text-muted">{t(step.body, locale)}</span>
                    </span>
                  </Card>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      </details>
      <details name="explore">
        <summary><Icon.Lotus />{dict.dailySeva.jaapTitle}<Icon.ChevronDown /></summary>
      <Section tone="brand">
        <div className="mx-auto max-w-3xl text-center">
          <Icon.Sparkle className="mx-auto h-8 w-8 text-marigold-300" />
          <h2 className="mt-5 font-deva text-4xl text-sandal-50 sm:text-5xl">
            {dailySeva.namJaap.mantra}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-sandal-200">
            {t(dailySeva.namJaap.guidance, locale)}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href={localePath(locale, "/daily-seva/nam-jaap")} variant="onbrand">
              {dict.dailySeva.jaapTitle}
            </ButtonLink>
            <ButtonLink
              href={localePath(locale, "/library/audio")}
              variant="secondary"
              className="border-sandal-400/40 bg-transparent text-sandal-100 hover:bg-night-700"
            >
              {dict.navGroups.audio}
            </ButtonLink>
          </div>
        </div>
      </Section>

      </details>
      <details name="explore">
        <summary><Icon.Heart />{dict.home.donateTitle}<Icon.ChevronDown /></summary>
      <Section tone="canvas">
        <SectionHeader
          eyebrow={dict.nav.donate}
          title={dict.home.donateTitle}
          description={dict.home.donateBody}
          action={
            <ButtonLink href={localePath(locale, "/donate")} size="lg">
              <Icon.Heart className="h-5 w-5" />
              {dict.nav.donate}
            </ButtonLink>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {funds.slice(0, 4).map((fund, index) => (
            <Card key={fund.slug} interactive className="p-6">
              <Link href={localePath(locale, `/donate?fund=${fund.slug}`)} className="block">
                <h3 className="text-lg text-muted italic">Heading {index + 1}</h3>
                <p className="mt-2 text-sm text-muted italic">
                  Placeholder description. Two lines of copy describing what this fund pays for
                  and who it reaches.
                </p>
                <p className="mt-4 text-sm font-semibold text-muted italic">
                  Placeholder impact line
                </p>
              </Link>
            </Card>
          ))}
        </div>
      </Section>

      </details>
      {impact ? (
        <details name="explore">
        <summary><Icon.Users />{dict.home.impactTitle}<Icon.ChevronDown /></summary>
        <Section tone="raised">
          <SectionHeader
            align="center"
            eyebrow={t(impact.periodLabel, locale)}
            title={dict.home.impactTitle}
          />
          {hasImpactNumbers ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {impact.stats
                .filter((stat) => stat.value != null)
                .map((stat) => (
                  <Stat
                    key={stat.label.en}
                    value={stat.value?.toLocaleString(locale === "mr" ? "mr-IN" : "en-US")}
                    label={t(stat.label, locale)}
                    note={stat.verified ? undefined : "approximate"}
                  />
                ))}
            </div>
          ) : (
            <div className="mx-auto max-w-2xl">
              <Placeholder
                title="Seva figures are being compiled"
                contact={site.contact.charityEmail}
              >
                <p>
                  Meals served, blankets distributed and volunteer hours for the last twelve
                  months will be published here once the trustees have finalised them. Enter the
                  numbers in{" "}
                  <code className="rounded bg-surface px-1.5 py-0.5 text-sm">
                    content/data/visit.json
                  </code>{" "}
                  under <code className="rounded bg-surface px-1.5 py-0.5 text-sm">impact</code>.
                </p>
              </Placeholder>
            </div>
          )}
        </Section>
        </details>
      ) : null}

      {hero && (
        <details name="explore">
          <summary><Icon.Sparkle />{dict.nav.gallery}<Icon.ChevronDown /></summary>
          <Section tone="canvas">
            <Link className="block text-center font-semibold text-accent" href={localePath(locale, `/gallery/${hero.album.slug}`)}>
              <Image
                src={driveSrc(hero.photo.id, 2000)}
                alt={t(hero.photo.heroAlt ?? hero.album.title, locale)}
                width={1600}
                height={900}
                sizes="(max-width: 768px) 90vw, 768px"
                className="mx-auto mb-3 max-h-[50dvh] w-auto rounded-card object-contain"
              />
              {t(hero.album.title, locale)}
            </Link>
          </Section>
        </details>
      )}
      <details name="explore">
        <summary><Icon.Document />{dict.library.title}<Icon.ChevronDown /></summary>
      <Section tone="canvas">
        <SectionHeader
          eyebrow={dict.nav.library}
          title={dict.library.title}
          description={dict.library.intro}
          action={
            <ButtonLink href={localePath(locale, "/library")} variant="secondary">
              {dict.common.viewAll}
              <Icon.ArrowRight className="h-4 w-4" />
            </ButtonLink>
          }
        />
        <div className="grid gap-6 md:grid-cols-3">
          {featured.map((item) => (
            <LibraryCard key={item.slug} item={item} locale={locale} />
          ))}
        </div>
      </Section>

      </details>
      <details name="explore">
        <summary><Icon.Mail />{dict.home.connectTitle}<Icon.ChevronDown /></summary>
      <Section tone="raised">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeader
              eyebrow={dict.nav.connect}
              title={dict.home.connectTitle}
              description={dict.home.connectBody}
            />
            <ConnectStrip locale={locale} />
          </div>

          <div className="lg:col-span-5">
            <Card className="p-7">
              <Badge tone="accent">
                <Icon.Mail className="h-3.5 w-3.5" />
                {dict.navGroups.newsletter}
              </Badge>
              <h2 className="mt-4 text-2xl">{dict.connect.newsletterTitle}</h2>
              <p className="mt-2 text-muted">{dict.connect.newsletterBody}</p>
              <div className="mt-6">
                <NewsletterForm locale={locale} />
              </div>
            </Card>
          </div>
        </div>
      </Section>
      </details>
      </div>
    </div>
  );
}
