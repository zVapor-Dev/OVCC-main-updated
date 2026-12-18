import assert from "node:assert/strict";
import test from "node:test";
import { acceptedPartners, eventView, mergeEvents, ownEvents, VTC_ID } from "../lib/truckersmp-data";

test("the calendar merges hosted and attending events in UTC order, preferring hosted duplicates", () => {
  const hosted = { id: 2, name: "Hosted", start_at: "2026-11-20 18:00:00" };
  const attending = { id: 1, start_at: "2026-11-20 17:00:00" };
  assert.deepEqual(
    mergeEvents([
      [null, hosted],
      [{ id: "2", name: "Duplicate" }, {}, attending],
    ]),
    [attending, hosted],
  );
});

test("both partner response formats show the other VTC and exclude pending requests", () => {
  const us = { id: 87827, name: "Orvion" };
  const a = { id: 1, name: "A" },
    b = { id: 2, name: "B" };
  const wrapper = {
    partners: [
      { status: "Accepted", sender: us, receiver: a },
      { status: "Accepted", sender: b, receiver: us },
      { status: "Pending", sender: a, receiver: us },
    ],
  };
  for (const payload of [wrapper, [wrapper]]) {
    assert.deepEqual(
      acceptedPartners(payload).map((p) => p.name),
      ["A", "B"],
    );
  }
});

test("event details preserve TruckersMP permalinks and fall back when optional fields are absent", () => {
  const event = eventView({
    id: 3,
    url: "/events/3-convoy",
    game: { short: "ATS" },
    start_at: "2026-12-01 01:00:00",
    departure: { location: "Depot" },
    destination: { city: "Reno" },
  });
  assert.equal(event.url, "https://truckersmp.com/events/3-convoy");
  assert.equal(event.meetup, event.start);
  assert.equal(event.game, "ATS");
  assert.equal(event.route, "Depot ➔ Reno");
  assert.equal(
    eventView({ id: 3, url: "https://unrelated.example/events/3" }).url,
    "https://truckersmp.com/events/3",
  );
});

test("own events keep only Orvion's rows and split upcoming from past", () => {
  const row = (id: number, start: string, vtc = VTC_ID) => ({
    id,
    name: `Convoy ${id}`,
    start_at: start,
    vtc: { id: vtc, name: "x" },
    departure: { city: "Rostock" },
    arrive: { city: "Prague" },
  });
  const { upcoming, past } = ownEvents(
    [
      row(1, "2026-12-20 18:00:00"),
      row(2, "2026-12-01 18:00:00"),
      row(3, "2026-12-19 18:00:00"),
      row(4, "2026-12-25 18:00:00", 1),
      row(5, "2026-11-01 18:00:00"),
      { id: 6, start_at: "" },
    ],
    new Date("2026-12-17T12:00:00Z"),
  );
  assert.deepEqual(upcoming.map((e) => e.id), ["3", "1"]);
  assert.deepEqual(past.map((e) => e.id), ["2", "5"]);
  assert.equal(upcoming[0].departure, "Rostock");
  assert.equal(upcoming[0].arrival, "Prague");
});
