// Gemeinsame Hilfen der Seiten und Fenster (aus app/page.tsx herausgelöst, unverändert).
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Archive, BarChart3, FileSpreadsheet, Settings as SettingsIcon, X } from "lucide-react";
import type { AppState, Expense, Trip } from "../lib/types";
import { today } from "../lib/config";
import { touchDevice } from "../lib/device-settings";
import { ohneBild } from "../lib/entry-problems";

/** Kurze Meldung unten; mit „fehler“ als Warnung statt mit Häkchen. */
export type Notify = (text: string, undo?: () => void, art?: "fehler") => void;

// „Reisen“ und „Kosten & Belege“ sind in der Monatsübersicht aufgegangen; der Import ist von dort erreichbar.
export type Tab =
  | "Fahrten importieren"
  | "Monatsübersicht"
  | "Auswertungen"
  | "Einstellungen"
  | "Datensicherung";
export const tabs: { name: Tab; icon: typeof FileSpreadsheet }[] = [
  { name: "Monatsübersicht", icon: FileSpreadsheet },
  { name: "Auswertungen", icon: BarChart3 },
  { name: "Einstellungen", icon: SettingsIcon },
  { name: "Datensicherung", icon: Archive },
];
export const euro = (n: number) =>
  n.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
export const duration = (m: number) =>
  `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} Std.`;
export const dateDe = (d: string) => (d ? d.split("-").reverse().join(".") : "–");
/** „1 Reise“, „2 Reisen“. */
export const anzahl = (n: number, eins: string, viele: string) => `${n} ${n === 1 ? eins : viele}`;
export const uid = () =>
  typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `rk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
export const blankTrip = (settings: AppState["settings"]): Trip => {
  const vehicle = (settings.vehicles || []).find(
    (item) => item.id === settings.defaultVehicleId,
  );
  return {
    id: uid(),
    date: new Date().toLocaleDateString("sv-SE"),
    endDate: new Date().toLocaleDateString("sv-SE"),
    startTime: "08:00",
    endTime: "17:00",
    startPlace: "",
    destination: "",
    purpose: "",
    customer: "",
    order: "",
    costCenter: "",
    plate: vehicle?.plate || "",
    vehicle: vehicle?.name || "",
    vehicleId: vehicle?.id,
    vehicleType:
      vehicle?.ownership === "privatwagen"
        ? "privatfahrzeug"
        : "firmenfahrzeug",
    businessKm: 0,
    privateKm: 0,
    tripType: "dienstlich",
    notes: "",
    overnight: false,
    absenceConfirmed: false,
    meals: { breakfast: false, lunch: false, dinner: false },
    status: "ungeprüft",
    sourceHash: "",
    importedAt: new Date().toISOString(),
    warnings: [],
  };
};

/** Reisefenster (Neu, Bearbeiten, Löschen) über der Monatsübersicht. */
export const blankExpense = (): Expense => ({
  id: uid(),
  date: today(),
  category: "Parken",
  description: "",
  gross: 0,
  net: 0,
  vatRate: 19,
  vat: 0,
  currency: "EUR",
  exchangeRate: 1,
  paymentType: "privat vorgestreckt",
  paidBy: "Reisender",
  reimbursementStatus: "offen",
  businessShare: 100,
  notes: "",
  status: "ungeprüft",
  warnings: [],
});
/** Kostenfenster (Neu, Bearbeiten, Löschen) über der Monatsübersicht. */
export function focusFirstField() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelector<HTMLElement>(".modal-body input:not([type=hidden]):not([disabled]), .modal-body select, .modal-body textarea")?.focus();
  }));
}

/** Zähler der Stapelerfassung im Fenster. */
export function BatchCount({ count, noun }: { count: number; noun: [string, string] }) {
  if (!count) return null;
  return <span className="batch-count" role="status">{count} {count === 1 ? noun[0] : noun[1]} in dieser Runde erfasst</span>;
}
/** Rückfrage über einem Fenster. Vorbelegt ist immer der sichere Knopf; Escape und ein Klick daneben wählen ihn ebenfalls. */
export function Rueckfrage({ titel, text, ja, nein, aufJa, aufNein }: { titel: string; text: string; ja: string; nein: string; aufJa: () => void; aufNein: () => void }) {
  const sicher = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const vorher = document.activeElement;
    sicher.current?.focus();
    return () => { if (vorher instanceof HTMLElement && vorher.isConnected) vorher.focus({ preventScroll: true }); };
  }, []);
  return <div className="rueckfrage" onMouseDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); aufNein(); } }}
    onKeyDown={(e) => {
      e.stopPropagation();
      if (e.key === "Escape") { e.preventDefault(); aufNein(); }
      if (e.key === "Tab") { e.preventDefault(); const knoepfe = [...e.currentTarget.querySelectorAll("button")]; knoepfe[(knoepfe.indexOf(document.activeElement as HTMLButtonElement) + 1) % knoepfe.length].focus(); }
    }}>
    <div role="alertdialog" aria-modal="true" aria-label={titel}>
      <h2>{titel}</h2><p>{text}</p>
      <footer><button type="button" className="ghost" onClick={aufJa}>{ja}</button><button type="button" className="primary" ref={sicher} onClick={aufNein}>{nein}</button></footer>
    </div>
  </div>;
}

/** Fenster schließen (X, Klick daneben): fragt nur, wenn etwas eingegeben wurde. „frage“ gehört neben das Fenster. */
export function useVerwerfen(schliessen: () => void, geaendert?: () => boolean, foto = false) {
  const [fragt, setFragt] = useState(false);
  return {
    versuchen: () => { if (geaendert?.()) setFragt(true); else schliessen(); },
    frage: fragt && <Rueckfrage titel="Eingaben verwerfen?" text={foto ? "Eingaben und Belegfoto sind noch nicht gespeichert." : "Die Eingaben sind noch nicht gespeichert."}
      ja="Verwerfen" nein="Weiter bearbeiten" aufJa={() => { setFragt(false); schliessen(); }} aufNein={() => setFragt(false)} />,
  };
}

/** Stand beim Öffnen (je Eintrag); die Funktion sagt, ob seitdem etwas eingegeben wurde. */
export function useGeaendert(id: string | undefined, wert: unknown) {
  const anfang = useRef<{ id?: string; stand: string } | null>(null);
  if (!anfang.current || anfang.current.id !== id) anfang.current = { id, stand: ohneBild(wert) };
  return () => anfang.current!.stand !== ohneBild(wert);
}

/** Grund neben dem Speichern-Knopf. */
export function FormProblem({ text, className = "" }: { text: string; className?: string }) {
  return <p className={`form-problem ${className}`} role={className ? undefined : "alert"}><AlertTriangle size={17} /><span>{text}</span></p>;
}

/** Nach einem vergeblichen Speichern das markierte Feld ins Bild holen; am PC steht dort gleich der Cursor. */
export function useMarkiertesFeld(versuch: unknown) {
  useEffect(() => {
    if (!versuch) return;
    const feld = document.querySelector<HTMLElement>(".modal-body [aria-invalid=true], .receipt-capture [aria-invalid=true]");
    feld?.scrollIntoView({ block: "center" });
    if (!touchDevice()) feld?.focus({ preventScroll: true });
  }, [versuch]);
}

export function Modal({
  title,
  close,
  geaendert,
  foto,
  children,
  onSubmitShortcut,
  wide = false,
}: {
  title: string;
  /** Schließt sofort (verwirft). */
  close: () => void;
  /** Wurde etwas eingegeben? Dann fragen X und Klick daneben nach. */
  geaendert?: () => boolean;
  /** Neues Belegfoto dabei (nur für den Text der Rückfrage). */
  foto?: boolean;
  children: React.ReactNode;
  /** Breiteres Fenster für zweispaltige Formulare. */
  wide?: boolean;
  /** Strg+Enter (macOS: ⌘+Enter) im Fenster. */
  onSubmitShortcut?: () => void;
}) {
  // Immer die aktuelle Fassung: Strg+Enter verlässt erst das Feld (z. B. „Händler“ übernimmt dabei die gelernte Regel)
  // und speichert nach dem Neuzeichnen – sonst ginge der Stand von vor dem Verlassen des Felds ins Speichern.
  const submitRef = useRef(onSubmitShortcut);
  submitRef.current = onSubmitShortcut;
  const { versuchen, frage } = useVerwerfen(close, geaendert, foto);
  return (<>
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        // Ohne preventDefault nähme der Klick der Rückfrage den Cursor gleich wieder weg.
        if (e.target === e.currentTarget) { e.preventDefault(); versuchen(); }
      }}
    >
      <div
        className={wide ? "modal modal-wide" : "modal"}
        onKeyDown={onSubmitShortcut ? (e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            const active = document.activeElement;
            if (active instanceof HTMLElement && e.currentTarget.contains(active)) active.blur();
            setTimeout(() => submitRef.current?.(), 0);
          }
        } : undefined}
      >
        <header>
          <h2>{title}</h2>
          <button className="icon" aria-label="Schließen" onClick={versuchen}>
            <X />
          </button>
        </header>
        <div className="modal-body">{children}</div>
      </div>
    </div>
    {frage}
  </>);
}
export function Empty({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="empty">
      <div>{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}
