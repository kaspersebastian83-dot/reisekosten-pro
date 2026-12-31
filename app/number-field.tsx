import { useEffect, useState, type InputHTMLAttributes } from "react";
import { zahlAlsText, zahlAusEingabe } from "../lib/number-input";

/**
 * Zahlenfeld als Text (statt type="number"): „1.234,50“ bleibt 1.234,50, das Mausrad ändert nichts, unabhängig von der
 * Browsersprache. Nicht Lesbares wird als NaN gemeldet – die Prüfung vor dem Speichern hält es auf (lib/entry-problems.ts).
 */
export function ZahlFeld({ wert, setWert, geld = false, nullZeigen = false, nachkomma = 2, ...rest }: {
  wert: number | undefined; setWert: (wert: number | undefined) => void;
  /** Betrag: nach dem Verlassen mit zwei Nachkommastellen. */
  geld?: boolean;
  /** 0 anzeigen statt leer (wo 0 eine Angabe ist). */
  nullZeigen?: boolean; nachkomma?: number;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type">) {
  const anzeige = (zahl: number | undefined) => zahlAlsText(zahl, { geld, null: nullZeigen });
  const [text, setText] = useState(() => anzeige(wert));
  const [aktiv, setAktiv] = useState(false);
  const gelesen = zahlAusEingabe(text, nachkomma);
  // Von außen geändert (Beleg gelesen, Netto neu berechnet, nächster Eintrag): übernehmen. Der eigene Text bleibt beim Tippen stehen.
  useEffect(() => {
    if (!Object.is(gelesen || 0, wert || 0) && !Number.isNaN(wert)) setText(anzeige(wert));
  }, [wert]); // eslint-disable-line react-hooks/exhaustive-deps
  return <input {...rest} type="text" autoComplete="off" inputMode={nachkomma ? "decimal" : "numeric"} value={text}
    placeholder={rest.placeholder ?? (geld ? "0,00" : undefined)}
    aria-invalid={rest["aria-invalid"] || (!aktiv && Number.isNaN(gelesen)) || undefined}
    onFocus={(event) => { setAktiv(true); rest.onFocus?.(event); }}
    onChange={(event) => { setText(event.target.value); setWert(zahlAusEingabe(event.target.value, nachkomma)); }}
    onBlur={(event) => { setAktiv(false); if (!Number.isNaN(gelesen)) setText(anzeige(gelesen)); rest.onBlur?.(event); }} />;
}
