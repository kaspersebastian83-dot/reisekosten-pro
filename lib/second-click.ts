/*
 * Schneller zweiter Klick (1.22.0): Ein Doppelklick auf „Bestätigen“ buchte den nächsten Beleg ungesehen, ein Doppeltipp auf
 * „Speichern & fertig“ öffnete dahinter die Kamera. Ein zweiter Druck an derselben Stelle zählt deshalb nicht, wenn sich die
 * Seite unter dem Finger geändert hat – oder wenn es derselbe Speichern-Knopf ist (data-einmal).
 */
export interface Druck { x: number; y: number; zeit: number; ziel: unknown; einmal: boolean }
const SPERRE_MS = 500, UMKREIS_PX = 24;

/** nochDa: Das zuerst gedrückte Element liegt noch an seiner Stelle. */
export function istZweiterKlick(vorher: Druck | null, jetzt: Druck, nochDa: boolean) {
  if (!vorher || jetzt.zeit - vorher.zeit > SPERRE_MS || Math.hypot(jetzt.x - vorher.x, jetzt.y - vorher.y) > UMKREIS_PX) return false;
  return jetzt.ziel === vorher.ziel ? vorher.einmal : !nochDa;
}

const BEDIENBAR = "button, a, input, select, textarea, label, summary";

/** Für die ganze App einschalten; gibt die Funktion zum Ausschalten zurück. Tastatur und Programmaufrufe sind nicht betroffen. */
export function zweitenKlickAbfangen(doc: Document = document) {
  let letzter: Druck | null = null, sperren = false;
  const druck = (event: PointerEvent) => {
    const element = event.target instanceof Element ? event.target : null;
    const ziel = element?.closest(BEDIENBAR) || element;
    const jetzt: Druck = { x: event.clientX, y: event.clientY, zeit: event.timeStamp, ziel, einmal: !!element?.closest("[data-einmal]") };
    const alt = letzter?.ziel instanceof Element ? letzter.ziel : null;
    const nochDa = !!letzter && !!alt?.isConnected && alt.contains(doc.elementFromPoint(letzter.x, letzter.y));
    sperren = istZweiterKlick(letzter, jetzt, nochDa);
    // Ein abgefangener Druck verlängert die Pause (dritter Klick), ändert aber nicht, wovon sie ausging.
    letzter = sperren && letzter ? { ...letzter, zeit: jetzt.zeit } : jetzt;
  };
  const abfangen = (event: MouseEvent) => {
    // detail 0: Tastatur oder element.click().
    if (!sperren || (event.type === "click" && event.detail === 0)) return;
    event.preventDefault(); event.stopImmediatePropagation();
  };
  // Dazwischen getippt: Dann ist der nächste Klick kein Doppelklick mehr.
  const getippt = () => { letzter = null; };
  doc.addEventListener("pointerdown", druck, true);
  doc.addEventListener("keydown", getippt, true);
  doc.addEventListener("input", getippt, true);
  doc.addEventListener("mousedown", abfangen, true);
  doc.addEventListener("click", abfangen, true);
  return () => {
    doc.removeEventListener("pointerdown", druck, true);
    doc.removeEventListener("keydown", getippt, true);
    doc.removeEventListener("input", getippt, true);
    doc.removeEventListener("mousedown", abfangen, true);
    doc.removeEventListener("click", abfangen, true);
  };
}
