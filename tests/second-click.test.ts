import { describe, expect, it } from "vitest";
import { istZweiterKlick, type Druck } from "../lib/second-click";

const druck = (patch: Partial<Druck> = {}): Druck => ({ x: 100, y: 100, zeit: 1000, ziel: "speichern", einmal: false, ...patch });

describe("Schneller zweiter Klick (1.22.0)", () => {
  it("zählt nicht, wenn sich die Seite unter dem Finger geändert hat", () => {
    expect(istZweiterKlick(druck(), druck({ zeit: 1400, ziel: "naechster Beleg" }), false)).toBe(true);
  });
  it("zählt nicht auf demselben Speichern-Knopf", () => {
    expect(istZweiterKlick(druck({ einmal: true }), druck({ zeit: 1120, einmal: true }), true)).toBe(true);
  });
  it("zählt auf demselben gewöhnlichen Knopf (Monat weiter, weiter)", () => {
    expect(istZweiterKlick(druck(), druck({ zeit: 1120 }), true)).toBe(false);
  });
  it("zählt auf dem Nachbarn, wenn sich nichts geändert hat (zwei Haken)", () => {
    expect(istZweiterKlick(druck(), druck({ x: 115, zeit: 1200, ziel: "Mittagessen" }), true)).toBe(false);
  });
  it("zählt nach einer halben Sekunde, an anderer Stelle und als erster Klick", () => {
    expect(istZweiterKlick(druck(), druck({ zeit: 1501, ziel: "b" }), false)).toBe(false);
    expect(istZweiterKlick(druck(), druck({ x: 130, zeit: 1100, ziel: "b" }), false)).toBe(false);
    expect(istZweiterKlick(null, druck(), false)).toBe(false);
  });
});
