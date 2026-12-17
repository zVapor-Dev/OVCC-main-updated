import assert from "node:assert/strict";
import test from "node:test";
import { acceptedPartners, eventView, mergeEvents, ownEvents } from "../lib/truckersmp-data";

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

test("own events keep only Orvion-hosted rows, split around now", () => {
  const ours = { id: 87827, name: "Orvion" };
  const rows = [
    { id: 1, vtc: ours, start_at: "2026-01-01 18:00:00", departure: { city: "Rostock" }, arrive: { city: "Prague" } },
    { id: 2, vtc: ours, start_at: "2026-03-01 18:00:00" },
    { id: 3, vtc: { id: 5, name: "Other" }, start_at: "2026-04-01 18:00:00" },
    { id: 4, vtc: ours, start_at: "2026-02-01 18:00:00" },
    { id: 5, vtc: ours, start_at: "" },
    null,
  ];
  const { upcoming, past } = ownEvents(rows, new Date("2026-01-15T00:00:00Z"));
  assert.deepEqual(upcoming.map((e) => e.id), ["4", "2"]);
  assert.deepEqual(past.map((e) => e.id), ["1"]);
  assert.equal(past[0].from, "Rostock");
  assert.equal(past[0].to, "Prague");
});
