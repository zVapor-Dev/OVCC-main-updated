import { CalendarDays, ChevronRight, Clock } from "lucide-react";
import { FallbackImage } from "@/components/fallback-image";
import { SITE_NAME } from "@/lib/site";
import { getOwnEvents } from "@/lib/truckersmp";
import { type CalendarEvent, ownEvents } from "@/lib/truckersmp-data";
import "../calendar.css";
import "./convoys.css";

const title = `Our Convoys — ${SITE_NAME}`;
const description =
  "Convoys hosted by Orvion Convoy Control (TruckersMP VTC 87827): route, server, meetup and start times. Timezone: UTC.";
const image = "https://i.vgy.me/XmPJ6F.png";
export const metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: SITE_NAME, title, description, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};
export const dynamic = "force-dynamic";

/** TruckersMP times are "YYYY-MM-DD HH:MM:SS" in UTC. */
const utc = (value: string) => new Date(`${value.replace(" ", "T")}Z`);
const day = new Intl.DateTimeFormat("en", { day: "numeric", timeZone: "UTC" });
const month = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });
const full = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
  hourCycle: "h23",
  timeZone: "UTC",
});

function EventCard({ event, past }: { event: CalendarEvent; past?: boolean }) {
  const start = utc(event.start);
  return (
    <article className={`convoy-card${past ? " convoy-card-past" : ""}`}>
      <div className="convoy-banner">
        <FallbackImage src={event.banner ?? "/bannerv.png"} fallback="/bannerv.png" alt="" loading="lazy" />
        <div className="convoy-date">
          <span className="text-xl font-extrabold leading-none">{day.format(start)}</span>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-white/70">
            {month.format(start)}
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg font-bold leading-snug">{event.title}</h3>
        <div className="mt-3 flex justify-between gap-4 text-sm text-white/50">
          <span>{event.game}</span>
          <span className="text-right">{event.server}</span>
        </div>
        <p className="mt-3 text-sm">
          <span className="text-emerald-400">{event.departure}</span>
          <span aria-label="to" className="mx-2 text-white/30">
            →
          </span>
          <span className="text-[#FFBE00]">{event.arrival}</span>
        </p>
        <dl className="mt-5 space-y-3 border-t border-white/10 pt-5 text-sm text-white/70">
          <div className="flex items-center gap-3">
            <Clock size={14} className="text-white/30" aria-hidden />
            <dt className="sr-only">Meetup</dt>
            <dd>Meetup: {full.format(utc(event.meetup))} UTC</dd>
          </div>
          <div className="flex items-center gap-3">
            <CalendarDays size={14} className="text-white/30" aria-hidden />
            <dt className="sr-only">Start</dt>
            <dd>Start: {full.format(start)} UTC</dd>
          </div>
        </dl>
        <a
          href={event.url}
          target="_blank"
          rel="noreferrer"
          className="mt-auto inline-flex items-center gap-1 pt-6 font-bold text-[#FFBE00] hover:text-white"
        >
          View details <ChevronRight size={16} aria-hidden />
          <span className="sr-only">for {event.title} on TruckersMP</span>
        </a>
      </div>
    </article>
  );
}

function Grid({ events, past }: { events: CalendarEvent[]; past?: boolean }) {
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <EventCard key={event.id} event={event} past={past} />
      ))}
    </div>
  );
}

export default async function ConvoysPage() {
  let feed;
  try {
    feed = await getOwnEvents();
  } catch (error) {
    console.error("Own events unavailable", error);
  }
  const { upcoming, past } = ownEvents(feed?.value ?? []);
  return (
    <main>
      <section className="events-hero">
        <FallbackImage src={image} fallback="/bannerv.png" alt="Orvion Convoy Control Convoys" />
        <div className="events-hero-overlay" />
        <div className="events-hero-content px-4">
          <h1 className="mb-3 text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
            Our <span className="text-[#FFBE00]">Convoys</span>
          </h1>
          <p className="max-w-xl text-sm text-white/60 sm:text-base">
            Convoys hosted by Orvion CC on TruckersMP. All times are in UTC.
          </p>
        </div>
      </section>
      <section aria-label="Upcoming convoys" className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 md:px-12">
        {!feed ? (
          <p className="py-16 text-center" role="status">
            Our convoys are unavailable. Please try again later.
          </p>
        ) : (
          <>
            {feed.stale && (
              <p role="status" className="mb-6 text-amber-300">
                TruckersMP is unavailable. These convoys are from the last saved list.
              </p>
            )}
            {upcoming.length ? (
              <Grid events={upcoming} />
            ) : (
              <p className="py-12 text-center text-white/60" role="status">
                No upcoming convoys are planned yet. Keep an eye on our Discord.
              </p>
            )}
          </>
        )}
      </section>
      {past.length > 0 && (
        <section aria-labelledby="past-convoys" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 md:px-12">
          <h2 id="past-convoys" className="mb-6 text-2xl font-bold">
            Past convoys
          </h2>
          <Grid events={past} past />
        </section>
      )}
    </main>
  );
}
