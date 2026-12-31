import type { AppState, Expense, ReceiptSuggestion, Settings, Trip } from "./types";
import { duplicateMessage, linkingErrors, projectNumber, validDate } from "./receipt-linking";
import { manualTripErrors, manualTripInterval, projectPlace } from "./manual-trip";

/** Erster Grund, warum sich eine Eingabe nicht speichern lässt: Text für die Speicherleiste und das Feld, das markiert wird. */
export interface Problem { feld: string; text: string }

const unlesbar = (feld: string, name: string, beispiel = "12,50"): Problem => ({ feld, text: `${name} nicht lesbar. Bitte so eingeben: ${beispiel}` });
const kursFehlt = (currency: string): Problem => ({ feld: "exchangeRate", text: `Bitte den Kurs für ${currency} angeben (EZB-Kurs holen oder Kartenabrechnung).` });
const betrag = (gross: number | undefined): Problem | null => Number.isNaN(gross) ? unlesbar("gross", "Betrag", "1.234,50")
  : !gross || gross < 0 || !Number.isFinite(gross) ? { feld: "gross", text: "Bitte den Betrag eingeben." } : null;
const datum = (date: string | undefined): Problem | null => validDate(date) ? null : { feld: "date", text: "Bitte das Rechnungsdatum eingeben." };
const zuordnung = (value: Parameters<typeof linkingErrors>[0]): Problem | null => {
  const [text] = linkingErrors(value);
  return text ? { feld: value.projectNumber?.trim() && !projectNumber(value.projectNumber) ? "projectNumber" : "stay", text } : null;
};

export function expenseProblem(state: AppState, expense: Expense): Problem | null {
  const zahl = ([["net", "Netto"], ["fuelLiters", "Liter"], ["odometer", "Kilometerstand"], ["businessShare", "Dienstlicher Anteil"]] as const)
    .find(([feld]) => Number.isNaN(expense[feld]));
  const doppelt = duplicateMessage(state, expense);
  return datum(expense.date) || betrag(expense.gross)
    || (expense.currency !== "EUR" && !(expense.exchangeRate > 0) ? kursFehlt(expense.currency) : null)
    || (zahl ? unlesbar(zahl[0], zahl[1], zahl[0] === "odometer" ? "45.100" : zahl[0] === "businessShare" ? "100" : undefined) : null)
    || zuordnung(expense)
    || (doppelt ? { feld: "invoiceNumber", text: doppelt } : null);
}

/** Beleg-Eingang: Was für die Übernahme als Ausgabe fehlt (Doppelte prüft das Fenster selbst, es kennt den Eingangsbeleg). */
export function receiptProblem(suggestion: ReceiptSuggestion): Problem | null {
  const currency = suggestion.currency || "EUR";
  return datum(suggestion.date) || betrag(suggestion.gross)
    || (currency !== "EUR" && !((suggestion.exchangeRate || 0) > 0) ? kursFehlt(currency) : null)
    || zuordnung({ ...suggestion, date: suggestion.date!, category: suggestion.category || "" });
}

/** Kurzfassung von manualTripErrors für die Speicherleiste; ohne Treffer hier gilt dessen erster Text. */
export function tripProblem(trip: Trip, originalProject?: string): Problem | null {
  const zahl = ([["businessKm", "Dienstliche Kilometer"], ["kmStart", "Kilometerstand Start"], ["kmEnd", "Kilometerstand Ende"], ["manualAbsenceMinutes", "Manuelle Abwesenheit"]] as const)
    .find(([feld]) => Number.isNaN(trip[feld]));
  if (zahl) return unlesbar(zahl[0], zahl[1], zahl[0] === "businessKm" ? "42,5" : zahl[0] === "manualAbsenceMinutes" ? "480" : "45.100");
  const [erster] = manualTripErrors(trip, originalProject);
  if (!erster) return null;
  if (!trip.noProject && !projectPlace(trip.order) && (originalProject === undefined || trip.order !== originalProject)) return { feld: "order", text: "Bitte das Projekt angeben, z. B. 26.0123 Musterstadt." };
  if (!trip.purpose.trim()) return { feld: "purpose", text: "Bitte den Reisegrund angeben." };
  if (!trip.destination.trim()) return { feld: "destination", text: "Bitte das Reiseziel angeben." };
  if (!manualTripInterval(trip)) {
    const leer = (["date", "startTime", "endTime"] as const).find((feld) => !trip[feld]);
    if (leer) return { feld: leer, text: "Bitte Abfahrt und Rückkehr vollständig angeben." };
    return { feld: (trip.endDate || trip.date) < trip.date ? "endDate" : "endTime", text: "Die Rückkehr muss nach der Abfahrt liegen." };
  }
  return { feld: trip.overnight && !manualTripInterval(trip)!.nights ? "overnight" : "endDate", text: erster };
}

export function settingsProblem(settings: Settings): string {
  if (Number.isNaN(settings.internalMinutes)) return "Grenze (Minuten) nicht lesbar. Bitte so eingeben: 480";
  const tarif = settings.tariffs.find((t) => Number.isNaN(t.amount));
  return tarif ? `Tarif „${tarif.label}“: Betrag nicht lesbar. Bitte so eingeben: 14,00` : "";
}

/** Vergleichsfassung einer Eingabe: ohne Bilddaten (groß), unlesbare Zahlen bleiben von leeren unterscheidbar. */
export const ohneBild = (wert: unknown) => JSON.stringify(wert, (schluessel, v) => schluessel === "dataUrl" ? undefined : typeof v === "number" && Number.isNaN(v) ? "unlesbar" : v) ?? "";
