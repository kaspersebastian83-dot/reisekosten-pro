import { describe, expect, it } from "vitest";
import { calculateDay, groupTripsByDay } from "../lib/calculations";
import { defaultSettings } from "../lib/config";
import {
  isVimcarHeaders,
  rowsToTrips,
  sameLocation,
  suggestMapping,
} from "../lib/importer";
import { normalizeState } from "../lib/storage";
import { closingPreview } from "../lib/statement-closing";

const headers = [
  "Fahrzeug",
  "Kennzeichen",
  "Abfahrt_datum",
  "Abfahrt_uhrzeit",
  "Ankunft_datum",
  "Ankunft_uhrzeit",
  "Km-Stand",
  "Ankunft_kmstand",
  "Strecke_km",
  "Betrieb_km",
  "Arbeitsweg_km",
  "Privat_km",
  "Start Adresse",
  "End Adresse",
  "Geschäftspartner/in",
  "Anlass der Fahrt",
  "Fahrer/in",
  "Fahrtdauer_min",
  "Standdauer_min",
  "Bemerkung",
  "Kostenstelle",
];

const row = (values: Partial<Record<string, string>>) => ({
  Fahrzeug: "VW Passat",
  Kennzeichen: "K-RK 2026",
  Abfahrt_datum: "09.03.2026",
  Abfahrt_uhrzeit: "08:25:29",
  Ankunft_datum: "09.03.2026",
  Ankunft_uhrzeit: "17:16:49",
  "Km-Stand": "124000,000",
  Ankunft_kmstand: "124406,688",
  Strecke_km: "406,688",
  Betrieb_km: "406,688",
  Arbeitsweg_km: "0,0",
  Privat_km: "0,0",
  "Start Adresse": "Bürostraße 59, 53111 Bonn",
  "End Adresse": "Musterstraße 24, 50667 Köln",
  "Geschäftspartner/in": "Kunde Bonn",
  "Anlass der Fahrt": "Begutachtung",
  "Fahrer/in": "Max Mustermann",
  Fahrtdauer_min: "192",
  Standdauer_min: "30",
  Bemerkung: "",
  Kostenstelle: "",
  ...values,
});

describe("Vimcar-Importprofil", () => {
  it("veröffentlicht keine persönlichen Adressen als Vorgabe", () => {
    const migrated = normalizeState({
      settings: {
        ...structuredClone(defaultSettings),
        homeAddress: "",
        firstWorkplace: "",
      },
    });
    expect(migrated.settings.homeAddress).toBe("");
    expect(migrated.settings.firstWorkplace).toBe("");
  });

  it("erkennt die Anbieterstruktur und ordnet Betrieb_km statt Strecke_km zu", () => {
    expect(isVimcarHeaders(headers)).toBe(true);
    const mapping = suggestMapping(headers);
    expect(mapping.businessKm).toBe("Betrieb_km");
    expect(mapping.totalKm).toBe("Strecke_km");
    expect(mapping.commuteKm).toBe("Arbeitsweg_km");
  });

  it("importiert nur Betriebsfahrten und trennt Arbeitsweg sowie Privat", () => {
    const mapping = suggestMapping(headers);
    const result = rowsToTrips(
      [
        row({
          Abfahrt_uhrzeit: "07:00:00",
          Ankunft_uhrzeit: "07:20:00",
          Betrieb_km: "0,0",
          Arbeitsweg_km: "20,0",
          Strecke_km: "20,0",
        }),
        row({
          Abfahrt_uhrzeit: "07:30:00",
          Ankunft_uhrzeit: "07:45:00",
          Betrieb_km: "0,0",
          Privat_km: "10,0",
          Strecke_km: "10,0",
        }),
        row({}),
      ],
      mapping,
      [],
      defaultSettings.vehicles,
      defaultSettings.defaultVehicleId,
      defaultSettings.homeAddress,
      defaultSettings.firstWorkplace,
    );

    expect(result.trips).toHaveLength(1);
    expect(result.ignoredCommute).toBe(1);
    expect(result.ignoredPrivate).toBe(1);
    expect(result.trips[0].businessKm).toBe(406.688);
    expect(result.trips[0].plate).toBe("K-RK 2026");
    expect(result.trips[0].driver).toBe("Max Mustermann");
  });

  it("berechnet die Tagesabwesenheit aus erster bis letzter Betriebsfahrt", () => {
    const mapping = suggestMapping(headers);
    const result = rowsToTrips(
      [
        row({
          Abfahrt_uhrzeit: "08:25:29",
          Ankunft_uhrzeit: "10:00:00",
          Betrieb_km: "100,0",
          Strecke_km: "100,0",
        }),
        row({
          Abfahrt_uhrzeit: "15:30:00",
          Ankunft_uhrzeit: "17:16:49",
          Betrieb_km: "100,0",
          Strecke_km: "100,0",
        }),
      ],
      mapping,
      [],
      defaultSettings.vehicles,
      defaultSettings.defaultVehicleId,
    );
    const grouped = groupTripsByDay(result.trips);
    const day = calculateDay(
      "2026-03-09",
      grouped.get("2026-03-09") || [],
      defaultSettings,
    );

    expect(day.absenceMinutes).toBe(532);
    expect(day.allowanceAfter).toBe(14);
    expect(day.totalKm).toBe(200);
  });

  it("rechnet nach einer Privatfahrt am Morgen ab der ersten Betriebsfahrt, ohne Rückfrage", () => {
    const mapping = suggestMapping(headers);
    const result = rowsToTrips(
      [
        row({
          Abfahrt_uhrzeit: "07:30:00",
          Ankunft_uhrzeit: "08:00:00",
          Betrieb_km: "0,0",
          Privat_km: "10,0",
          Strecke_km: "10,0",
        }),
        row({}),
      ],
      mapping,
      [],
      defaultSettings.vehicles,
      defaultSettings.defaultVehicleId,
    );

    expect(result.trips[0].absenceConfirmed).toBe(true);
    expect(result.trips[0].warnings).toEqual([]);
    expect(result.trips[0].status).toBe("geprüft");
    expect(result.trips[0].startTime).toBe("08:25:29");
  });

  const run = (rows: ReturnType<typeof row>[]) => rowsToTrips(rows, suggestMapping([...headers, "Firma", "Start Koordinate", "End Koordinate"]), [], defaultSettings.vehicles, defaultSettings.defaultVehicleId);
  const HOME = "Wohnweg 1, 50667 Köln", OFFICE = "Bürostraße 59, 53111 Bonn", SITE = "Werkstraße 7, 60311 Frankfurt";
  const commute = (date: string, from: string, to: string, start: string, end: string) => row({ Abfahrt_datum: date, Ankunft_datum: date, Abfahrt_uhrzeit: start, Ankunft_uhrzeit: end,
    Betrieb_km: "0,0", Arbeitsweg_km: "30,0", Strecke_km: "30,0", "Start Adresse": from, "End Adresse": to, "Geschäftspartner/in": "", "Anlass der Fahrt": "" });
  const leg = (date: string, from: string, to: string, start: string, end: string, partner: string, more: Partial<Record<string, string>> = {}) => row({ Abfahrt_datum: date, Ankunft_datum: date,
    Abfahrt_uhrzeit: start, Ankunft_uhrzeit: end, Betrieb_km: "50,0", Strecke_km: "50,0", "Km-Stand": "", Ankunft_kmstand: "", "Start Adresse": from, "End Adresse": to, "Geschäftspartner/in": partner, ...more });

  it("übernimmt das Projekt aus Geschäftspartner/in oder Firma und lässt Werkstattfahrten ohne Projekt zu", () => {
    const result = run([
      leg("02.03.2026", HOME, SITE, "08:00:00", "09:00:00", "26.0123 Frankfurt"),
      leg("03.03.2026", HOME, SITE, "08:00:00", "09:00:00", "", { Firma: "26.0456 Mainz" }),
      leg("04.03.2026", HOME, SITE, "08:00:00", "09:00:00", "25.0662 Duisburg", { Firma: "Stahlwerk" }),
      leg("05.03.2026", HOME, SITE, "08:00:00", "09:00:00", "Autohaus Muster", { "Anlass der Fahrt": "Inspektion" }),
      leg("06.03.2026", HOME, SITE, "08:00:00", "09:00:00", "Neuer Brandschaden Mainz"),
      leg("09.03.2026", HOME, SITE, "08:00:00", "09:00:00", "26.0401 Kerpen", { Firma: "26.0337 Wuppertal" }),
    ]);
    expect(result.trips.map((t) => [t.order, t.customer, !!t.noProject, t.status])).toEqual([
      ["26.0123 Frankfurt", "", false, "geprüft"],
      ["26.0456 Mainz", "", false, "geprüft"],
      ["25.0662 Duisburg", "Stahlwerk", false, "geprüft"],
      ["", "Autohaus Muster", true, "geprüft"],
      ["", "Neuer Brandschaden Mainz", false, "geprüft"],
      ["26.0337 Wuppertal", "26.0401 Kerpen", false, "importiert"],
    ]);
    expect(result.trips[5].warnings.join(" ")).toContain("Zwei Projektangaben");
    const state = normalizeState({ settings: defaultSettings, trips: result.trips });
    const warnings = closingPreview(state, "2026-03").warnings.map((w) => w.message);
    // Werkstatt: kein Hinweis. Schaden ohne Nummer: Hinweis bleibt.
    expect(warnings.filter((w) => w.includes("Projektzuordnung ist unklar"))).toHaveLength(1);
    expect(warnings.some((w) => w.includes("ungeprüft") && w.includes("2026-03-05"))).toBe(false);
  });

  it("fasst Fahrten zu einer mehrtägigen Reise zusammen, wenn das Auto über Nacht auswärts steht", () => {
    const result = run([
      commute("09.03.2026", HOME, OFFICE, "07:00:00", "07:40:00"),
      commute("09.03.2026", OFFICE, HOME, "17:00:00", "17:40:00"),
      leg("10.03.2026", HOME, "Flughafenring 1, 44319 Dortmund", "05:00:00", "06:30:00", "26.0349 Bukarest"),
      leg("12.03.2026", "Flughafenring 1, 44319 Dortmund", HOME, "15:00:00", "16:30:00", "26.0349 Bukarest", { "Anlass der Fahrt": "Rückfahrt" }),
      // Gleiche Angabe an zwei Tagen, aber abends zu Hause: zwei einzelne Fahrten.
      leg("16.03.2026", SITE, HOME, "15:00:00", "16:00:00", "Labor Muster"),
      leg("17.03.2026", HOME, SITE, "08:00:00", "09:00:00", "Labor Muster"),
    ]);
    expect(result.trips).toHaveLength(3);
    const trip = result.trips[0];
    expect([trip.date, trip.endDate, trip.startTime, trip.endTime, trip.overnight, trip.businessKm, trip.destination, trip.order]).toEqual(
      ["2026-03-10", "2026-03-12", "05:00:00", "16:30:00", true, 100, "Bukarest", "26.0349 Bukarest"]);
    expect(trip.status).toBe("importiert");
    expect(trip.warnings.join(" ")).toContain("Mehrtägige Reise aus Vimcar");
    expect(trip.notes).toContain("Zeilen 4–5");
    expect(result.review.find((r) => r.index === 3)).toMatchObject({ status: "excluded", classification: "mehrtägige Reise" });
    const days = groupTripsByDay(result.trips);
    expect(["2026-03-10", "2026-03-11", "2026-03-12"].map((d) => calculateDay(d, days.get(d)!, defaultSettings).allowanceBefore)).toEqual([14, 28, 14]);
    // Zweiter Import derselben Datei: nichts doppelt.
    const again = rowsToTrips([leg("10.03.2026", HOME, "Flughafenring 1, 44319 Dortmund", "05:00:00", "06:30:00", "26.0349 Bukarest"),
      leg("12.03.2026", "Flughafenring 1, 44319 Dortmund", HOME, "15:00:00", "16:30:00", "26.0349 Bukarest", { "Anlass der Fahrt": "Rückfahrt" })],
      suggestMapping(headers), result.trips, defaultSettings.vehicles, defaultSettings.defaultVehicleId);
    expect(again.trips).toHaveLength(0);
    expect(again.duplicates).toBe(1);
  });

  it("zieht einen Zwischenhalt im Büro von der Abwesenheit ab", () => {
    const result = run([
      commute("07.04.2026", HOME, OFFICE, "07:00:00", "07:40:00"),
      leg("07.04.2026", OFFICE, SITE, "10:30:00", "11:00:00", "26.0123 Frankfurt"),
      leg("07.04.2026", SITE, OFFICE, "13:00:00", "13:30:00", "26.0123 Frankfurt", { "Anlass der Fahrt": "Rückfahrt" }),
      leg("07.04.2026", OFFICE, SITE, "15:30:00", "16:00:00", "26.0124 Frankfurt"),
      leg("07.04.2026", SITE, HOME, "18:30:00", "19:00:00", "26.0124 Frankfurt", { "Anlass der Fahrt": "Rückfahrt" }),
    ]);
    expect(result.trips).toHaveLength(4);
    // 10:30–19:00 = 8:30 Std., ohne 13:30–15:30 im Büro 6:30 Std. → keine Pauschale.
    expect(result.trips[0].manualAbsenceMinutes).toBe(390);
    expect(result.trips[0].notes).toContain("13:30–15:30");
    expect(result.trips.every((t) => t.status === "geprüft")).toBe(true);
    const day = calculateDay("2026-04-07", result.trips, defaultSettings);
    expect([day.absenceMinutes, day.allowanceBefore]).toEqual([390, 0]);
  });

  // Codex-Hinweise zu PR #66
  const HOTEL = "Hotelweg 3, 80331 München";
  const outbound = () => leg("10.03.2026", HOME, HOTEL, "08:00:00", "12:00:00", "26.0999 Musterstadt");
  const allowances = (result: ReturnType<typeof run>) => [...groupTripsByDay(result.trips)].map(([day, trips]) => [day, calculateDay(day, trips, defaultSettings).allowanceBefore]).sort();

  it("endet bei Rückkehr nach Mitternacht am Ankunftstag", () => {
    const result = run([
      commute("09.03.2026", OFFICE, HOME, "17:00:00", "17:40:00"),
      outbound(),
      leg("12.03.2026", HOTEL, HOME, "22:00:00", "01:00:00", "26.0999 Musterstadt", { Ankunft_datum: "13.03.2026", "Anlass der Fahrt": "Rückfahrt" }),
      // Am Rückkehrtag noch zwei Fahrten mit Halt zu Hause: Der Tag gehört zur Reise, keine kürzere Abwesenheit.
      leg("13.03.2026", HOME, SITE, "09:00:00", "10:00:00", "26.0998 Musterdorf"),
      leg("13.03.2026", SITE, HOME, "11:00:00", "12:00:00", "26.0998 Musterdorf", { "Anlass der Fahrt": "Rückfahrt" }),
      leg("13.03.2026", HOME, SITE, "14:00:00", "15:00:00", "26.0997 Musterheim"),
    ]);
    expect([result.trips[0].date, result.trips[0].endDate, result.trips[0].endTime]).toEqual(["2026-03-10", "2026-03-13", "01:00:00"]);
    expect(result.trips.every((t) => t.manualAbsenceMinutes === undefined)).toBe(true);
    expect(allowances(result)).toEqual([["2026-03-10", 14], ["2026-03-11", 28], ["2026-03-12", 28], ["2026-03-13", 14]]);
  });

  it("zählt doppelte Zeilen in einer mehrtägigen Reise nur einmal und meldet sie", () => {
    const back = () => leg("12.03.2026", HOTEL, HOME, "18:00:00", "22:00:00", "26.0999 Musterstadt", { "Anlass der Fahrt": "Rückfahrt" });
    const evening = commute("09.03.2026", OFFICE, HOME, "17:00:00", "17:40:00");
    // Doppelte Zeilen direkt hintereinander und als zweiter Block am Ende der Datei
    for (const rows of [[evening, outbound(), outbound(), back(), back()], [evening, outbound(), back(), outbound(), back()]]) {
      const result = run(rows);
      expect(result.trips).toHaveLength(1);
      expect([result.trips[0].businessKm, result.trips[0].totalKm, result.trips[0].driveMinutes, result.trips[0].endDate]).toEqual([100, 100, 384, "2026-03-12"]);
      expect(result.trips[0].notes).toContain("aus 2 Vimcar-Fahrten");
      expect(result.duplicates).toBe(2);
      expect(result.review.map((r) => r.status).sort()).toEqual(["duplicate", "duplicate", "excluded", "excluded", "ready"]);
    }
  });

  it("rundet die Abwesenheit ohne Zwischenhalt auf angefangene Minuten auf", () => {
    const day = (end: string) => {
      const result = run([
        commute("06.04.2026", HOME, OFFICE, "07:00:00", "07:40:00"),
        leg("07.04.2026", OFFICE, SITE, "08:00:00", "09:00:00", "26.0123 Frankfurt"),
        leg("07.04.2026", SITE, OFFICE, "10:00:00", "11:00:00", "26.0123 Frankfurt", { "Anlass der Fahrt": "Rückfahrt" }),
        leg("07.04.2026", OFFICE, SITE, "12:00:00", end, "26.0124 Frankfurt"),
      ]);
      return [result.trips[0].manualAbsenceMinutes, calculateDay("2026-04-07", result.trips, defaultSettings).allowanceBefore];
    };
    expect(day("17:00:00")).toEqual([480, 0]);   // genau 8 Stunden: keine Pauschale
    expect(day("17:00:01")).toEqual([481, 14]);  // mehr als 8 Stunden
  });

  it("erkennt nahe GPS-Hausnummern als dieselbe Adresse", () => {
    expect(
      sameLocation(
        "Musterstraße 24, 50667 Köln",
        "Musterstraße 20, 50667 Köln",
      ),
    ).toBe(true);
    expect(
      sameLocation(
        "Musterstraße 30, 50667 Köln",
        "Musterstraße 20, 50667 Köln",
      ),
    ).toBe(false);
  });

  it("überspringt denselben Vimcar-Datensatz beim zweiten Import", () => {
    const mapping = suggestMapping(headers);
    const first = rowsToTrips([row({})], mapping, []);
    const second = rowsToTrips([row({})], mapping, first.trips);
    expect(second.trips).toHaveLength(0);
    expect(second.duplicates).toBe(1);
  });
});
