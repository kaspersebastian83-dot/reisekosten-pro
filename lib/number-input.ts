/*
 * Zahlenfelder als Text lesen (1.22.0). Vorher type="number": Aus „1.234,50“ wurde je nach Browsersprache 234,50 und das
 * Mausrad über dem Feld änderte den Betrag. Regel: entweder eindeutig verstanden oder gar nicht – geraten wird nie.
 */

/** Leer → undefined, nicht lesbar → NaN. „1.234“ ist deutsch tausendzweihundertvierunddreißig, „12.50“ ein Dezimalpunkt. */
export function zahlAusEingabe(text: string, nachkomma = 2): number | undefined {
  const roh = String(text ?? "").replace(/\s|€/g, "");
  if (!roh) return undefined;
  const [, ganz, dezimal = ""] = /^(\d+|[1-9]\d{0,2}(?:\.\d{3})+)(?:,(\d*))?$/.exec(roh) || /^(\d+)\.(\d{1,2})$/.exec(roh) || [];
  if (ganz === undefined || dezimal.length > nachkomma) return NaN;
  return Number(`${ganz.replace(/\./g, "")}.${dezimal || 0}`);
}

/** Zahl deutsch anzeigen. Geld mit zwei Stellen; gespeicherte weitere Stellen bleiben sichtbar. 0 bleibt leer, außer mit „null“. */
export function zahlAlsText(wert: number | undefined | null, { geld = false, null: nullZeigen = false } = {}): string {
  if (wert === undefined || wert === null || !Number.isFinite(wert) || (!wert && !nullZeigen)) return "";
  return wert.toLocaleString("de-DE", { minimumFractionDigits: geld && wert ? 2 : 0, maximumFractionDigits: 6 });
}
