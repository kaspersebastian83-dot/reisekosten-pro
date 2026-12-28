import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DayDetails } from "../app/calculation-details";
import { describe, expect, it } from "vitest";
import { buildStatement, calculateDay, round2 } from "../lib/calculations";
import { KEINE_STRECKE, csvRecordLines, parseImportFile, rowsToTrips, suggestMapping } from "../lib/importer";
import { demoState } from "../lib/demo";
import { normalizeState } from "../lib/storage";

const mapping = { date: "date", endDate: "endDate", startTime: "start", endTime: "end", businessKm: "km" };
const source = { date: "09.03.2026", start: "08:00", end: "17:00", km: "12,50" };

describe("Importprüfung", () => {
  it("zeigt bestehende und dateiinterne Duplikate statt sie aus der Vorschau zu entfernen", () => {
    const first = rowsToTrips([source], mapping, []).trips[0];
    const result = rowsToTrips([source, source, { ...source, date: "10.03.2026" }, { ...source, date: "10.03.2026" }], mapping, [first]);
    expect(result.review.map((r) => r.status)).toEqual(["duplicate", "duplicate", "ready", "duplicate"]);
    expect(result.review[0].reason).toContain("gespeichert");
    expect(result.review[3].reason).toContain("Datei");
    expect(result.review.map((r) => r.index)).toEqual([0, 1, 2, 3]);
  });
  it.each([
    { date: "2026-02-31" }, { endDate: "31.02.2026" }, { endDate: "08.03.2026" },
    { start: "25:00" }, { km: "kaputt" }, { km: "-2" },
  ])("lässt ungültige Zeilen nicht bestätigen: %s", (patch) => {
    const result = rowsToTrips([{ ...source, ...patch }], mapping, []);
    expect(result.trips).toHaveLength(0); expect(result.review[0].status).toBe("invalid");
    expect(result.review[0].reason).toContain("korrigieren");
  });
  it("erhält optionale Leerzeiten und Excel-Uhrzeiten", () => {
    expect(rowsToTrips([{ ...source, start: "", end: "" }], mapping, []).review[0].status).toBe("ready");
    expect(rowsToTrips([{ ...source, start: 0.5 }], mapping, []).trips[0].startTime).toBe("12:00");
  });
  it("nimmt Kilometerstände nie als Strecke, genaue Spalten „km“/„Kilometer“ weiter", () => {
    expect(suggestMapping(["Datum", "Kilometerstand Start", "Kilometerstand Ende"]).businessKm).toBeUndefined();
    expect(suggestMapping(["Datum", "Km-Stand Start", "Km-Stand Ende", "Tachostand"]).businessKm).toBeUndefined();
    expect(suggestMapping(["Datum", "Kilometerstand Start", "Kilometerstand Ende", "dienstliche Kilometer"]).businessKm).toBe("dienstliche Kilometer");
    expect(suggestMapping(["Datum", "Kilometerstand Start", "km"]).businessKm).toBe("km");
    expect(suggestMapping(["Datum", "Kilometerstand Start", "Kilometer"]).businessKm).toBe("Kilometer");
    expect(suggestMapping(["Datum", "Kilometerstand Start", "gefahrene Kilometer gesamt"]).businessKm).toBe("gefahrene Kilometer gesamt");
    const nurStaende = suggestMapping(["Datum", "Abfahrt", "Zielort", "Kilometerstand Start", "Kilometerstand Ende"]);
    expect([nurStaende.startPlace, nurStaende.endTime, nurStaende.kmStart, nurStaende.kmEnd]).toEqual([undefined, undefined, "Kilometerstand Start", "Kilometerstand Ende"]);
    // Codex-Hinweis zu #65: Schreibweise mit Bindestrich/Leerzeichen („Kilometer-Stand“, „Kilometer Stand“)
    for (const [start, ende] of [["Kilometer-Stand Start", "Kilometer-Stand Ende"], ["Kilometer Stand Start", "Kilometer Stand Ende"]]) {
      const m = suggestMapping(["Datum", "Abfahrt", "Zielort", start, ende]);
      expect([m.businessKm, m.startPlace, m.endTime, m.kmStart, m.kmEnd]).toEqual([undefined, undefined, undefined, start, ende]);
    }
  });
  it("weist in der Vorschau auf fehlende Spalte für dienstliche Kilometer hin, ohne es an der Fahrt zu speichern", () => {
    const zeile = { Datum: "14.07.2026", Abfahrt: "08:00", Zielort: "Bonn", Reisezweck: "Ortstermin", "Kilometerstand Start": "45100", "Kilometerstand Ende": "45168" };
    const ohne = rowsToTrips([zeile], suggestMapping(Object.keys(zeile)), []);
    expect(ohne.review[0].status).toBe("ready");
    expect(ohne.review[0].reason).toContain(KEINE_STRECKE);
    expect(ohne.trips[0].businessKm).toBe(0);
    expect(ohne.trips[0].warnings).not.toContain(KEINE_STRECKE);
    const mit = rowsToTrips([{ ...zeile, km: "68" }], suggestMapping([...Object.keys(zeile), "km"]), []);
    expect(mit.trips[0].businessKm).toBe(68);
    expect(mit.review[0].reason).not.toContain(KEINE_STRECKE);
  });
  it.each([
    ["01.12.2026 08:15", "2026-12-01"], ["2026-12-01 00:00:00", "2026-12-01"], ["2026-12-01T00:00:00.000Z", "2026-12-01"],
    ["Di 01.12.2026", "2026-12-01"], ["Dienstag, 01.12.2026", "2026-12-01"], ["Di., 01.12.26 08:15 Uhr", "2026-12-01"],
  ])("liest das Datum aus „%s“ richtig (nicht als 12. Januar oder Vortag)", (text, iso) => {
    const zeile = { Datum: text, Zielort: "Bonn", km: "10" };
    expect(rowsToTrips([zeile], suggestMapping(Object.keys(zeile)), []).trips.map((t) => t.date)).toEqual([iso]);
  });
  it.each(["12/2026", "Dezember 2026", "31.02.2026 08:00", "46357"])("rät bei „%s“ kein Datum, sondern meldet es", (text) => {
    const zeile = { Datum: text, Zielort: "Bonn", km: "10" };
    const { review, trips } = rowsToTrips([zeile], suggestMapping(Object.keys(zeile)), []);
    expect(trips).toHaveLength(0);
    expect(review[0].reason).toContain("Datum ungültig");
  });
  it("liest Kilometerstände mit Tausenderpunkt als ganze Kilometer", () => {
    const zeile = { Datum: "14.07.2026", Zielort: "Bonn", km: "68.5", "Kilometerstand Start": "45.100", "Kilometerstand Ende": "45.168 km" };
    const [trip] = rowsToTrips([zeile], suggestMapping(Object.keys(zeile)), []).trips;
    expect([trip.kmStart, trip.kmEnd, trip.businessKm]).toEqual([45100, 45168, 68.5]);
  });
  it("zeigt private und Arbeitsweg-Zeilen mit Gründen", () => {
    const headers = ["Abfahrt_datum", "Abfahrt_uhrzeit", "Ankunft_datum", "Ankunft_uhrzeit", "Betrieb_km", "Arbeitsweg_km", "Privat_km"];
    const rows = [{ Abfahrt_datum: source.date, Betrieb_km: 0, Arbeitsweg_km: 10, Privat_km: 0 }, { Abfahrt_datum: source.date, Betrieb_km: 0, Arbeitsweg_km: 0, Privat_km: 10 }];
    const result = rowsToTrips(rows, suggestMapping(headers), []);
    expect(result.review.map((r) => r.status)).toEqual(["excluded", "excluded"]);
    expect(result.ignoredCommute).toBe(1); expect(result.ignoredPrivate).toBe(1);
  });
  it("macht die bestehenden Nicht-Erstattungsregeln auch bei zugeordneten allgemeinen Fahrtenarten sichtbar", () => {
    const result = rowsToTrips([{ ...source, kind: "privat" }, { ...source, kind: "erste Tätigkeitsstätte" }], { ...mapping, tripType: "kind" }, []);
    expect(result.review.map((r) => r.status)).toEqual(["excluded", "excluded"]);
    expect(result.trips).toHaveLength(0);
  });
  it("behandelt Zollzeichen in unquotierten Feldern wie der CSV-Parser", () => {
    expect(csvRecordLines('Datum;Ziel\n09.03.2026;Ort 6"\n10.03.2026;B')).toEqual([1, 2, 3]);
  });
  it.each(["Text 08:00", "08:00 Uhr kaputt", "108:00", "08:00:00:10"])("blockiert unvollständig geparste Uhrzeit %s", (start) => {
    expect(rowsToTrips([{ ...source, start }], mapping, []).review[0].status).toBe("invalid");
  });
  it.each([[0.25, "06:00"], [0.75, "18:00"], [0.99999, "23:59:59"]])("liest die Excel-Zeit %s korrekt", (start, expected) => {
    expect(rowsToTrips([{ ...source, start }], mapping, []).trips[0].startTime).toBe(expected);
  });
  it("verknüpft CSV-Quote-Fehler mit dem betroffenen Datensatz statt error.row", async () => {
    const file = new File(['date;start;km;target\n09.03.2026;08:00;10;A\n\n10.03.2026;09:00;12;B\n11.03.2026;10:00;13;"C'], "synthetic.csv");
    const parsed = await parseImportFile(file);
    expect(parsed.rowNumbers.CSV).toEqual([2, 4, 5]);
    expect(parsed.rowErrors.CSV).toEqual([2]);
    const result = rowsToTrips(parsed.sheets.CSV, mapping, [], [], "", "", "", parsed.rowErrors.CSV);
    expect(result.review.map((r) => r.status)).toEqual(["ready", "ready", "invalid"]);
  });
  it("verfolgt echte CSV-Quellzeilen auch bei Leerzeilen, CRLF und mehrzeiligen Feldern", () => {
    expect(csvRecordLines('Datum;Ziel\r\n\r\n09.03.2026;"Ziel\r\nmit \"\"Zitat\"\""\r\n10.03.2026;B\r\n')).toEqual([1, 3, 5]);
  });
  it("sperrt fehlerhafte CSV-Datensätze", () => {
    expect(rowsToTrips([source], mapping, [], [], "", "", "", [0]).review[0].status).toBe("invalid");
  });
});

describe("Gespeicherte Erklärung aus derselben Berechnung", () => {
  it.each([0, 20])("erklärt gestelltes Frühstück auch bei %s Prozent", (percent) => {
    const state = demoState(); state.settings.tariffs.find((t) => t.kind === "breakfast")!.amount = percent;
    const trip = { ...state.trips[0], startTime: "08:00", endTime: "17:00", meals: { breakfast: true, lunch: true, dinner: false } };
    const result = calculateDay(trip.date, [trip], state.settings);
    expect(result.calculation?.meals.breakfast).toBe(true);
    expect(result.calculation?.mealPercent.breakfast).toBe(percent);
    expect(result.breakfastCut).toBe(round2(result.calculation!.fullRate * percent / 100));
    expect(result.allowanceAfter).toBe(Math.max(0, round2(result.allowanceBefore - result.breakfastCut - result.lunchCut - result.dinnerCut)));
  });
  it.each(["dienstwagen", "privatwagen"] as const)("versöhnt %s, Ausgaben und Tages-/Monatssummen", (ownership) => {
    const state = demoState(); state.settings.vehicles[0].ownership = ownership;
    state.settings.vehicles[0].reimbursementMethod = ownership === "privatwagen" ? "pauschale" : "keine";
    state.trips = [{ ...state.trips[0], date: "2026-07-14", vehicleId: state.settings.vehicles[0].id }];
    state.expenses = [{ ...state.expenses[0], date: "2026-07-15", category: "Parken", gross: 15.55, businessShare: 50, paymentType: "privat vorgestreckt", reimbursementStatus: "offen" }];
    const result = buildStatement(state, "2026-07");
    for (const row of result.rows) {
      expect(row.mileage).toBe(round2(row.contributions!.mileage.reduce((sum, x) => sum + x.amount, 0)));
      expect(row.openAmount).toBe(round2(row.allowanceAfter + row.mileage + row.contributions!.openExpenses));
    }
    expect(result.rows[1].contributions!.expenses[0].openAmount).toBe(7.78);
    expect(result.totals.openAmount).toBe(round2(result.rows.reduce((sum, r) => sum + r.openAmount, 0)));
  });
  it("zeigt den tatsächlich verwendeten Kilometersatz ohne Cent-Abkürzung", () => {
    const state = demoState(); state.expenses = [];
    state.settings.tariffs.find((t) => t.kind === "mileage")!.amount = 0.3333;
    state.trips = [{ ...state.trips[0], businessKm: 1000 }];
    const row = buildStatement(state, "2026-07").rows[0];
    const rendered = renderToStaticMarkup(createElement(DayDetails, { day: row }));
    expect(row.mileage).toBe(333.3);
    expect(rendered).toContain("0,3333 €/km");
    expect(rendered).toContain("333,30");
  });
  it("erklärt die Begrenzung gestellter Mahlzeiten auf null", () => {
    const state = demoState(); state.expenses = [];
    state.trips = [{ ...state.trips[0], startTime: "08:00", endTime: "17:00", meals: { breakfast: true, lunch: true, dinner: true } }];
    const row = buildStatement(state, "2026-07").rows[0];
    expect(row.allowanceAfter).toBe(0);
    const rendered = renderToStaticMarkup(createElement(DayDetails, { day: row }));
    expect(rendered).toContain("Begrenzung auf null: +14,00");
  });
  it("erklärt Monatsübergreifende Kilometer nur am Starttag", () => {
    const state = demoState(); state.expenses = [];
    state.trips = [{ ...state.trips[0], date: "2026-06-30", endDate: "2026-08-01" }];
    const result = buildStatement(state, "2026-07");
    expect(result.rows).toHaveLength(31);
    expect(result.rows.every((r) => r.contributions!.mileage[0].km === 0 && r.contributions!.mileage[0].reason.includes("Abfahrtstag"))).toBe(true);
  });
  it("erhält eingefrorene Erklärung und alte Sicherungen ohne erfundene Details", () => {
    const state = demoState(); const data = buildStatement(state, "2026-07");
    state.statements = [{ id: "synthetic", month: "2026-07", number: "TEST", createdAt: "2026-07-31", status: "freigegeben", locked: true, version: 1, data, settingsSnapshot: structuredClone(state.settings), expensesSnapshot: structuredClone(state.expenses) }];
    const saved = JSON.stringify(state.statements[0]); state.settings.tariffs.forEach((t) => t.amount = 0); state.expenses = [];
    expect(JSON.stringify(normalizeState(state).statements[0])).toBe(saved);
    const legacy = structuredClone(state); legacy.statements[0].data.rows.forEach((r) => { delete r.calculation; delete r.contributions; });
    expect(normalizeState(legacy).statements[0].data.rows.every((r) => !r.calculation && !r.contributions)).toBe(true);
  });  it("weist beschädigte optionale Erklärungsdaten bei JSON-Wiederherstellung zurück", () => {
    const state = demoState();
    state.statements = [{ id: "synthetic", month: "2026-07", number: "TEST", createdAt: "2026-07-31", status: "freigegeben", locked: true, version: 1, data: buildStatement(state, "2026-07") }];
    const bad = JSON.parse(JSON.stringify(state)); bad.statements[0].data.rows[0].contributions.mileage = "broken";
    expect(() => normalizeState(bad)).toThrow("Ungültiges Datenformat");
  });

});
