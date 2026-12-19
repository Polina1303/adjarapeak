import assert from "node:assert/strict";
import test from "node:test";
import {
  dayMonth,
  dateRange,
  privateTransfers,
  snowboardLessons,
  transferDates,
  trips,
  weekday,
  winterSchedule,
} from "../src/lib/winter-trips.ts";
import { WINTER_TRIP_TEXT } from "../src/lib/winter-trip-text.ts";

test("the Goderdzi calendar covers the season opening through the first Saturday of January", () => {
  const { departures } = winterSchedule(new Date("2026-12-17T12:00:00Z"));
  assert.deepEqual(
    departures.map(({ date }) => dayMonth(date)),
    [
      "19.12",
      "20.12",
      "21.12",
      "26.12",
      "27.12",
      "28.12",
      "29.12",
      "30.12",
      "31.12",
      "01.01",
      "02.01",
    ],
  );
  assert.deepEqual(
    departures.filter((d) => d.event === "request").map((d) => d.date),
    ["2026-12-31", "2027-01-01"],
  );
  assert.deepEqual(
    departures.map((d) => weekday(d.date, "RU")),
    ["сб", "вс", "пн", "сб", "вс", "пн", "вт", "ср", "чт", "пт", "сб"],
  );
  assert.equal(weekday("2027-01-02", "GE"), "შაბ");
  assert.equal(weekday("2027-01-02", "EN"), "Sat");
  for (const t of Object.values(WINTER_TRIP_TEXT)) {
    for (const d of departures) assert.ok(t.events[d.event]);
    for (const trip of Object.values(trips)) {
      for (const key of Object.keys(trip.fares)) assert.ok(t.fares[key]);
    }
  }
});

test("the schedule advances at midnight in Georgia and stops offering past tours", () => {
  const before = winterSchedule(new Date("2026-12-26T19:59:59Z"));
  assert.equal(before.departures[0].date, "2026-12-26");
  assert.equal(before.showTour, true);
  const after = winterSchedule(new Date("2026-12-26T20:00:00Z"));
  assert.equal(after.departures[0].date, "2026-12-27");
  assert.equal(after.showTour, false);
  const end = winterSchedule(new Date("2027-01-02T20:00:00Z"));
  assert.deepEqual(end.departures, []);
  assert.equal(end.showGudauri, false);
});

test("Gudauri keeps the flexible return after the 07:00 departure from Batumi", () => {
  assert.equal(
    winterSchedule(new Date("2026-12-29T02:59:59Z")).showOutbound,
    true,
  );
  const schedule = winterSchedule(new Date("2026-12-29T03:00:00Z"));
  assert.equal(schedule.showOutbound, false);
  assert.equal(schedule.showGudauri, true);
  assert.equal(
    winterSchedule(new Date("2027-01-02T09:00:00Z")).showGudauri,
    true,
  );
});

test("Goderdzi group bookings go to Denis and the Gudauri group transfer to Stas", () => {
  assert.equal(trips.goderdzi.contact, "ForMountains");
  assert.equal(trips.forestvilla.contact, "ForMountains");
  assert.equal(trips.gudauri.contact, "shpaksn");
});

test("Denis handles private Jeep transfers for all four resorts, including Gudauri", () => {
  assert.equal(privateTransfers.jeep.contact, "ForMountains");
  assert.deepEqual(privateTransfers.jeep.fares, [
    { resort: "goderdzi", prices: { 1: 550, 2: 800, 3: null } },
    { resort: "bakuriani", prices: { 1: null, 2: 1050, 3: 1250 } },
    { resort: "svaneti", prices: { 1: null, 2: 1750, 3: 1900 } },
    { resort: "gudauri", prices: { 1: null, 2: 1750, 3: 1900 } },
  ]);
  for (const t of Object.values(WINTER_TRIP_TEXT)) {
    for (const { resort } of privateTransfers.jeep.fares) assert.ok(t[resort]);
    for (const days of [1, 2, 3]) assert.ok(t.cars.days[days]);
    assert.ok(t.jeep.tetnuldi);
  }
});

test("Delica has separate vehicle fares, capacity and two-day terms, with bookings via Denis", () => {
  const { delica } = privateTransfers;
  assert.equal(delica.contact, "ForMountains");
  assert.equal(delica.name, "Mitsubishi Delica");
  assert.deepEqual(delica.fares, [
    { resort: "goderdzi", prices: { 1: 600, 2: 850, 3: null } },
    { resort: "bakuriani", prices: { 1: null, 2: 1100, 3: 1400 } },
    { resort: "svaneti", prices: { 1: null, 2: 1100, 3: 1400 } },
    { resort: "gudauri", prices: { 1: null, 2: 1300, 3: 1600 } },
  ]);
  for (const t of Object.values(WINTER_TRIP_TEXT)) {
    assert.match(t.delica.capacity, /6/);
    assert.ok(t.delica.pickup && t.delica.driver && t.delica.equipment);
    assert.notEqual(t.delica.overnight, t.jeep.overnight);
  }
  assert.match(WINTER_TRIP_TEXT.RU.delica.overnight, /на 2 дня/);
});

test("individual snowboard lessons in Goderdzi are booked with Stas independently of transfers", () => {
  assert.equal(snowboardLessons.contact, "shpaksn");
  assert.equal(snowboardLessons.hourlyRate, 120);
  const schedule = winterSchedule(new Date("2026-12-17T12:00:00Z"));
  assert.deepEqual(schedule.lessons, [
    { date: "2026-12-20", available: null },
    { date: "2026-12-26", available: { start: "11:00", end: "16:00" } },
    { date: "2026-12-27", available: { start: "11:00", end: "16:00" } },
  ]);
  assert.ok(schedule.departures.some(({ date }) => date === "2026-12-20"));
});

test("lesson days expire at the end of the advertised hours in Georgia", () => {
  const datesAt = (iso) =>
    winterSchedule(new Date(iso)).lessons.map(({ date }) => date);
  assert.equal(datesAt("2026-12-20T19:59:59Z")[0], "2026-12-20");
  assert.equal(datesAt("2026-12-20T20:00:00Z")[0], "2026-12-26");
  assert.equal(datesAt("2026-12-26T11:59:59Z")[0], "2026-12-26");
  assert.deepEqual(datesAt("2026-12-26T12:00:00Z"), ["2026-12-27"]);
  assert.deepEqual(datesAt("2026-12-27T12:00:00Z"), []);
});

test("the card groups consecutive dates, keeping gaps and on-request departures separate", () => {
  const { departures } = winterSchedule(new Date("2026-12-17T12:00:00Z"));
  assert.deepEqual(transferDates(departures, "RU"), {
    regular: "19–21 и 26–30\u00a0декабря, 2\u00a0января",
    onRequest: "31 декабря и 1 января",
  });
  assert.equal(
    dateRange(trips.forestvilla.start, trips.forestvilla.end, "RU"),
    "26–27 декабря",
  );
  assert.equal(
    transferDates(departures, "EN").onRequest,
    "31 December and 1 January",
  );
  assert.equal(
    transferDates(departures, "GE").onRequest,
    "31 დეკემბერი და 1 იანვარი",
  );
  const january = winterSchedule(new Date("2026-12-31T20:00:00Z"));
  assert.deepEqual(transferDates(january.departures, "RU"), {
    regular: "2\u00a0января",
    onRequest: "1 января",
  });
  assert.deepEqual(transferDates([], "RU"), { regular: "", onRequest: "" });
});

test("tour totals are separate from optional rental and per-person transfer fares", () => {
  assert.deepEqual(trips.goderdzi.fares, {
    oneWay: 80,
    dayReturn: 120,
    laterReturn: 160,
  });
  assert.deepEqual(trips.forestvilla.fares, { two: 750, three: 900 });
  assert.equal(trips.forestvilla.equipment, 180);
  assert.deepEqual(trips.gudauri.fares, { oneWay: 150, roundTrip: 280 });
});
