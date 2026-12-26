import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import {
  dayMonth,
  dateRange,
  privateTransfers,
  todayInGeorgia,
  winterLessons,
  transferDates,
  tripDate,
  tripFares,
  trips,
  weekday,
  winterSchedule,
} from "../src/lib/winter-trips.ts";
import {
  instructorIds,
  instructorPhotos,
  lessonDraft,
  lessonLanguages,
  teachingProfiles,
} from "../src/lib/winter-lessons.ts";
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

test("the overnight tour stays hidden while both group transfers are available", () => {
  const schedule = winterSchedule(new Date("2026-12-20T12:00:00Z"));
  assert.equal(schedule.showTour, false);
  assert.ok(schedule.departures.length > 0);
  assert.equal(schedule.showGudauri, true);
});

test("the schedule advances at midnight in Georgia and stops offering past departures", () => {
  const before = winterSchedule(new Date("2026-12-26T19:59:59Z"));
  assert.equal(before.departures[0].date, "2026-12-26");
  assert.equal(before.showTour, false);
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

test("the schedule and route guide offer only the remaining Gudauri fare after departure", () => {
  const outbound = winterSchedule(new Date("2026-12-29T02:59:59Z"));
  const inbound = winterSchedule(new Date("2026-12-29T03:00:00Z"));
  assert.deepEqual(tripFares("gudauri", !outbound.showOutbound), [
    ["oneWay", 150],
    ["roundTrip", 280],
  ]);
  assert.deepEqual(tripFares("gudauri", !inbound.showOutbound), [
    ["oneWay", 150],
  ]);
  assert.deepEqual(tripFares("goderdzi"), [
    ["oneWay", 80],
    ["dayReturn", 120],
    ["laterReturn", 160],
  ]);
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

test("Daniil comes first and Nika third in the shared profile and booking order", () => {
  assert.deepEqual(instructorIds, [
    "daniil",
    "lasha",
    "nika",
    "jimi",
    "redi",
    "sozar",
  ]);
});

test("instructor profiles use consistent labels for the reported language levels", () => {
  for (const [lang, { instructor: t }] of Object.entries(WINTER_TRIP_TEXT)) {
    const { native, good, intermediate, basic } = t.levels;
    const levels = {
      lasha: [native, intermediate, intermediate, basic],
      jimi: [native, good],
      redi: [native, good, intermediate],
      nika: [native, intermediate, good, good],
      sozar: [native, good, intermediate, intermediate],
      daniil: [native, basic],
    };
    for (const id of instructorIds) {
      const languages = lessonLanguages(id, lang);
      assert.deepEqual(
        languages.map(({ level }) => level),
        levels[id],
      );
      assert.deepEqual(
        languages.map(({ name }) => name),
        (id === "daniil" ? ["ru", "en"] : ["ka", "ru", "en", "tr"])
          .slice(0, levels[id].length)
          .map((code) => t.languageNames[code]),
      );
    }
    for (const [id, years] of Object.entries({
      lasha: [15, 4],
      jimi: [16, 13],
      redi: [7, 3],
      sozar: [15, 5],
    })) {
      assert.deepEqual(
        t[id].experience.map(({ value }) => parseInt(value, 10)),
        years,
      );
    }
    assert.match(t.redi.lessons, /\b10\b/);
    assert.equal(
      t.nika.experience[0].value,
      { RU: "С детства", EN: "Since childhood", GE: "ბავშვობიდან" }[lang],
    );
    assert.equal(parseInt(t.nika.experience[1].value, 10), 5);
  }
  assert.equal(teachingProfiles.redi.languages.ru, "B2");
  assert.equal(teachingProfiles.lasha.languages.tr, "A2");
  assert.deepEqual(teachingProfiles.daniil.languages, {
    ru: "native",
    en: "A2",
  });
  assert.deepEqual(teachingProfiles.jimi.languages, {
    ka: "native",
    ru: "good",
  });
});

test("instructor photos share a portrait size and have localized captions", async () => {
  for (const name of Object.values(instructorPhotos).flat()) {
    const photo = new URL(
      `../public/winter-trips/${name}.jpg`,
      import.meta.url,
    );
    const { width, height } = await sharp(fileURLToPath(photo)).metadata();
    assert.deepEqual([width, height], [600, 750], name);
    for (const { captions } of Object.values(WINTER_TRIP_TEXT)) {
      assert.ok(captions[name]);
    }
  }
});

test("lessons are requested from Stas every day independently of transfer dates", () => {
  assert.equal(winterLessons.contact, "shpaksn");
  assert.equal(winterLessons.hourlyRate, 120);
  assert.equal(todayInGeorgia(new Date("2026-12-26T19:59:59Z")), "2026-12-26");
  assert.equal(todayInGeorgia(new Date("2026-12-26T20:00:00Z")), "2026-12-27");
  assert.equal(
    winterSchedule(new Date("2027-01-04T12:00:00Z")).departures.length,
    0,
  );
  assert.deepEqual(teachingProfiles.redi.sports, ["ski", "freeride"]);
  assert.deepEqual(teachingProfiles.daniil.sports, ["snowboard"]);
  for (const [lang, { instructor: t }] of Object.entries(WINTER_TRIP_TEXT)) {
    assert.match(t.daily, /7/);
    for (const id of instructorIds) {
      const sport = teachingProfiles[id].sports[0];
      const [language] = lessonLanguages(id, lang);
      for (let day = 4; day <= 10; day++) {
        const date = "2027-01-" + String(day).padStart(2, "0");
        const url = new URL(
          lessonDraft(lang, id, sport, language.code, date, 2),
        );
        assert.equal(url.origin + url.pathname, "https://t.me/shpaksn");
        const text = url.searchParams.get("text");
        for (const value of [
          t[id].name,
          t.sports[sport],
          language.name,
          tripDate(date, lang) + " 2027",
          "240 ₾",
        ])
          assert.ok(text.includes(value), value);
      }
    }
    const draft = new URL(
      lessonDraft(lang, "lasha", "", "", "", 1),
    ).searchParams.get("text");
    assert.ok(draft.includes("120 ₾") && draft.includes(t.discuss));
  }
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
