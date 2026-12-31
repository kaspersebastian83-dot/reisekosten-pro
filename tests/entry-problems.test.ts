import { describe, expect, it } from "vitest";
import { blankExpense, blankTrip } from "../app/shared";
import { emptyState } from "../lib/config";
import { expenseProblem, ohneBild, receiptProblem, settingsProblem, tripProblem } from "../lib/entry-problems";
import type { Trip } from "../lib/types";

const state = () => structuredClone(emptyState);
const kosten = (patch = {}) => ({ ...blankExpense(), date: "2026-07-01", gross: 12, net: 10.08, ...patch });
const reise = (patch: Partial<Trip> = {}): Trip => ({ ...blankTrip(state().settings), date: "2026-07-01", endDate: "2026-07-01", order: "26.0123 Musterstadt", purpose: "Termin", destination: "Musterstadt", ...patch });

describe("Was fehlt, und in welchem Feld (1.22.0)", () => {
  it("Kosten: nennt Betrag und Datum getrennt", () => {
    expect(expenseProblem(state(), kosten())).toBeNull();
    expect(expenseProblem(state(), kosten({ gross: 0 }))).toEqual({ feld: "gross", text: "Bitte den Betrag eingeben." });
    expect(expenseProblem(state(), kosten({ date: "" }))).toMatchObject({ feld: "date" });
  });
  it("Kosten: eine unlesbare Zahl wird nie gespeichert", () => {
    expect(expenseProblem(state(), kosten({ gross: NaN }))).toMatchObject({ feld: "gross", text: expect.stringContaining("nicht lesbar") });
    for (const feld of ["net", "fuelLiters", "odometer", "businessShare"])
      expect(expenseProblem(state(), kosten({ [feld]: NaN })), feld).toMatchObject({ feld });
  });
  it("Kosten: Kurs, Projekt und doppelte Rechnung", () => {
    expect(expenseProblem(state(), kosten({ currency: "USD", exchangeRate: 0 }))).toMatchObject({ feld: "exchangeRate", text: expect.stringContaining("Kurs für USD") });
    expect(expenseProblem(state(), kosten({ projectNumber: "abc" }))).toMatchObject({ feld: "projectNumber" });
    const s = state(); s.expenses.push(kosten({ id: "alt", merchant: "Muster GmbH", invoiceNumber: "A-1" }));
    expect(expenseProblem(s, kosten({ id: "neu", merchant: "Muster GmbH", invoiceNumber: "A-1" }))).toMatchObject({ feld: "invoiceNumber" });
  });
  it("Beleg: Betrag, Datum und Kurs", () => {
    const beleg = { date: "2026-07-01", gross: 5, category: "Parken", confidence: 0 };
    expect(receiptProblem(beleg)).toBeNull();
    expect(receiptProblem({ ...beleg, gross: undefined })).toMatchObject({ feld: "gross" });
    expect(receiptProblem({ ...beleg, gross: NaN })).toMatchObject({ text: expect.stringContaining("nicht lesbar") });
    expect(receiptProblem({ ...beleg, date: "" })).toMatchObject({ feld: "date" });
    expect(receiptProblem({ ...beleg, currency: "CHF" })).toMatchObject({ feld: "exchangeRate" });
  });
  it("Reise: kurzer Grund mit Feld", () => {
    expect(tripProblem(reise())).toBeNull();
    expect(tripProblem(reise({ order: "" }))).toMatchObject({ feld: "order" });
    expect(tripProblem(reise({ noProject: true, order: "" }))).toBeNull();
    expect(tripProblem(reise({ order: "Altprojekt" }), "Altprojekt")).toBeNull();
    expect(tripProblem(reise({ purpose: " " }))).toMatchObject({ feld: "purpose" });
    expect(tripProblem(reise({ destination: "" }))).toMatchObject({ feld: "destination" });
    expect(tripProblem(reise({ startTime: "" }))).toMatchObject({ feld: "startTime" });
    expect(tripProblem(reise({ startTime: "08:00", endTime: "07:00" }))).toEqual({ feld: "endTime", text: "Die Rückkehr muss nach der Abfahrt liegen." });
    expect(tripProblem(reise({ endDate: "2026-06-30" }))).toMatchObject({ feld: "endDate" });
    expect(tripProblem(reise({ overnight: true }))).toMatchObject({ feld: "overnight" });
    expect(tripProblem(reise({ businessKm: NaN }))).toMatchObject({ feld: "businessKm" });
  });
  it("Einstellungen: unlesbarer Tarif oder Grenze", () => {
    const s = state().settings;
    expect(settingsProblem(s)).toBe("");
    expect(settingsProblem({ ...s, internalMinutes: NaN })).toMatch(/Grenze/);
    expect(settingsProblem({ ...s, tariffs: [{ ...s.tariffs[0], label: "Muster", amount: NaN }] })).toMatch(/Muster/);
  });
  it("Vergleich ohne Bilddaten erkennt Eingaben", () => {
    const a = kosten({ id: "x" });
    expect(ohneBild(a)).toBe(ohneBild({ ...a }));
    expect(ohneBild({ ...a, description: "neu" })).not.toBe(ohneBild(a));
    expect(ohneBild({ ...a, gross: NaN })).not.toBe(ohneBild({ ...a, gross: 0 }));
  });
});
