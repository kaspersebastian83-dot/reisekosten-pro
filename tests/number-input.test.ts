import { describe, expect, it } from "vitest";
import { zahlAlsText, zahlAusEingabe } from "../lib/number-input";

describe("Zahlen lesen, wie sie getippt wurden (1.22.0)", () => {
  it("liest deutsche Beträge mit Tausenderpunkt", () => {
    expect(zahlAusEingabe("1.234,50")).toBe(1234.5);
    expect(zahlAusEingabe("12.345.678,9")).toBe(12345678.9);
    expect(zahlAusEingabe("1.234")).toBe(1234);
    expect(zahlAusEingabe("45.100", 0)).toBe(45100);
  });
  it("liest Komma und Punkt als Dezimalzeichen", () => {
    expect(zahlAusEingabe("12,50")).toBe(12.5);
    expect(zahlAusEingabe("12.50")).toBe(12.5);
    expect(zahlAusEingabe("12.5")).toBe(12.5);
    expect(zahlAusEingabe("1234,5")).toBe(1234.5);
    expect(zahlAusEingabe(" 149 € ")).toBe(149);
  });
  it("nimmt Zwischenstände beim Tippen hin", () => {
    expect(zahlAusEingabe("12,")).toBe(12);
    expect(zahlAusEingabe("")).toBeUndefined();
    expect(zahlAusEingabe("  ")).toBeUndefined();
  });
  it("rät nicht bei unklaren Eingaben", () => {
    for (const text of ["1.23,4", "1,234.50", "12,505", "0.123", "12,5,0", "1.2.3", "-5", "abc", "1e3"])
      expect(zahlAusEingabe(text), text).toBeNaN();
    expect(zahlAusEingabe("12,5", 0)).toBeNaN();
  });
  it("zeigt Zahlen deutsch, ohne gespeicherte Nachkommastellen zu verlieren", () => {
    expect(zahlAlsText(1234.5, { geld: true })).toBe("1.234,50");
    expect(zahlAlsText(18.5, { geld: true })).toBe("18,50");
    expect(zahlAlsText(12.3456, { geld: true })).toBe("12,3456");
    expect(zahlAlsText(42.5)).toBe("42,5");
    expect(zahlAlsText(0)).toBe("");
    expect(zahlAlsText(0, { null: true })).toBe("0");
    expect(zahlAlsText(undefined)).toBe("");
  });
});
