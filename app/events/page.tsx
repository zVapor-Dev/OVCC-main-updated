import { Suspense } from "react";
import { CalendarDays, ChevronRight, Clock } from "lucide-react";
import { FallbackImage } from "@/components/fallback-image";
import { SITE_NAME } from "@/lib/site";
import { getOwnEvents } from "@/lib/truckersmp";
import { ownEvents, type CalendarEvent } from "@/lib/truckersmp-data";
import "../event/calendar.css";

const title = `Our Events — ${SITE_NAME}`;
const description =
  "Convoys hosted by Orvion Convoy Control (TruckersMP VTC 87827): routes, servers, meetup and start times. Times in UTC.";
const image = "https://i.vgy.me/XmPJ6F.png";
export const metadata = {
  title,
  description,
  openGraph: { type: "website", siteName: SITE_NAME, title, description, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};
export const dynamic = "force-dynamic";

/** TruckersMP stamps are "YYYY-MM-DD HH:MM:SS" in UTC. */
const utc = (stamp: string) => new Date(`${stamp.replace(" ", "T")}Z`);
const dayFormat = new Intl.DateTimeFormat("en", { day: "numeric", timeZone: "UTC" });
const monthFormat = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });
const fullFormat = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
});

function EventCard({ event, past }: { event: CalendarEvent; past?: boolean }) {
  const start = utc(event.start);
  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0d0c0c] shadow-[0_24px_60px_rgba(0,0,0,0.6)] transition hover:border-[#FFBE00]/40 ${past ? "opacity-70" : ""}`}
    >
      <div className="relative h-36 overflow-hidden">
        <FallbackImage
          src={event.banner ?? "/bannerv.png"}
          fallback="/bannerv.png"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/20 to-[#0d0c0c]" />
        <time
          dateTime={start.toISOString()}
          className="absolute left-4 top-4 flex flex-col items-center rounded-xl border border-white/10 bg-black/70 px-3 py-1.5 backdrop-blur"
        >
          <span className="text-xl font-extrabold leading-none">{dayFormat.format(start)}</span>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#FFBE00]">
            {monthFormat.format(start)}
          </span>
        </time>
      </div>
      <div className="flex flex-1 flex-col px-6 pb-6 pt-4">
        <h3 className="text-lg font-extrabold leading-snug">{event.title}</h3>
        <div className="mt-2 flex justify-between gap-4 text-sm text-white/50">
          <span>{event.game}</span>
          <span className="text-right">{event.server}</span>
        </div>
        <p className="mt-3 text-sm font-semibold">
          <span className="text-[#FFBE00]">{event.from}</span>
          <span aria-label="to" className="mx-2 text-white/40">
            →
          </span>
          <span className="text-white/80">{event.to}</span>
        </p>
        <dl className="mt-4 space-y-3 border-t border-white/10 pt-4 text-sm text-white/70">
          <div className="flex items-center gap-3">
            <Clock aria-hidden className="h-4 w-4 text-[#FFBE00]/70" />
            <dt>Meetup:</dt>
            <dd>{fullFormat.format(utc(event.meetup))} UTC</dd>
          </div>
          <div className="flex items-center gap-3">
            <CalendarDays aria-hidden className="h-4 w-4 text-[#FFBE00]/70" />
            <dt>Start:</dt>
            <dd>{fullFormat.format(start)} UTC</dd>
          </div>
        </dl>
        <a
          href={event.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center gap-1 pt-6 font-extrabold text-[#FFBE00] hover:underline"
        >
          View details <ChevronRight aria-hidden className="h-4 w-4" />
          <span className="sr-only"> for {event.title} on TruckersMP</span>
        </a>
      </div>
    </article>
  );
}

function Grid({ events, past }: { events: CalendarEvent[]; past?: boolean }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <EventCard key={event.id} event={event} past={past} />
      ))}
    </div>
  );
}

async function EventList() {
  let feed;
  try {
    feed = await getOwnEvents();
  } catch (error) {
    console.error("Own events unavailable", error);
    return (
      <p className="py-16 text-center" role="status">
        Our events are unavailable right now. Please try again later.
      </p>
    );
  }
  const { upcoming, past } = ownEvents(feed.value);
  return (
    <>
      {feed.stale && (
        <p role="status" className="mb-6 text-amber-300">
          TruckersMP is unavailable. These events are from the last saved list.
        </p>
      )}
      <h2 className="mb-6 text-2xl font-extrabold tracking-tight sm:text-3xl">
        Upcoming <span className="text-[#FFBE00]">convoys</span>
      </h2>
      {upcoming.length ? (
        <Grid events={upcoming} />
      ) : (
        <p className="rounded-3xl border border-white/10 bg-white/5 px-6 py-10 text-center text-white/60">
          No upcoming convoys are planned yet. Keep an eye on our Discord for the next one.
        </p>
      )}
      {past.length > 0 && (
        <>
          <h2 className="mb-6 mt-16 text-2xl font-extrabold tracking-tight text-white/80 sm:text-3xl">
            Past convoys
          </h2>
          <Grid events={past.slice(0, 12)} past />
        </>
      )}
    </>
  );
}

export default function OwnEventsPage() {
  return (
    <main>
      <section className="events-hero">
        <FallbackImage src={image} fallback="/bannerv.png" alt="Orvion Convoy Control convoy" />
        <div className="events-hero-overlay" />
        <div className="events-hero-content px-4">
          <h1 className="mb-3 text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
            Our <span className="text-[#FFBE00]">Events</span>
          </h1>
          <p className="max-w-xl text-sm text-white/60 sm:text-base">
            Convoys hosted by Orvion CC on TruckersMP. All times are in UTC.
          </p>
        </div>
      </section>
      <section aria-label="Orvion CC events" className="mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 md:px-12">
        <Suspense
          fallback={
            <p role="status" className="py-16 text-center">
              Loading our events…
            </p>
          }
        >
          <EventList />
        </Suspense>
      </section>
    </main>
  );
}
