import type { Trip } from "./types";

/*
 * Vimcar-Fahrtenbuch: aus einzelnen Fahrten werden prüfbare Dienstreisen (1.21.0).
 *
 * Vimcar liefert eine Zeile je Fahrt. Für die Reisekosten fehlte danach an jeder Fahrt etwas, das in der Datei schon steht:
 *  - das Projekt („26.0123 Musterstadt“ unter Geschäftspartner/in oder Firma) → gehört in „Projekt“, nicht in „Kunde“;
 *  - mehrtägige Reisen (Auto steht über Nacht am Flughafen, P+R oder Hotel) → eine Reise mit Rückkehrdatum;
 *  - Zwischenhalte an Wohnung oder erster Tätigkeitsstätte → kürzere Abwesenheit als „Manuelle Abwesenheit (Min.)“.
 * Wohnung und erste Tätigkeitsstätte stehen ebenfalls in der Datei: Es sind die Enden der Arbeitsweg-Fahrten.
 * Reine Aufbereitung des Imports – Berechnung (buildStatement) und Datenformat bleiben, bis auf das freiwillige Feld
 * Trip.noProject, unverändert.
 */

export interface VimcarItem { index: number; trip: Trip }
export interface VimcarHelpers {
  kind: (row: Record<string, unknown>) => "dienstlich" | "erste Tätigkeitsstätte" | "privat" | "unbekannt";
  date: (row: Record<string, unknown>) => string;
  /** Minuten seit Mitternacht für „Abfahrt_uhrzeit“ / „Ankunft_uhrzeit“; NaN, wenn nicht lesbar. */
  minutes: (row: Record<string, unknown>, field: "start" | "end") => number;
  sameLocation: (a: string, b: string) => boolean;
  /** Wohnung und erste Tätigkeitsstätte aus den Einstellungen, falls hinterlegt. */
  known?: string[];
  /** Doppelte Zeilen (Zeilenindex): zählen nicht mit, weder für die Kilometer einer mehrtägigen Reise noch als Fahrt des Tages. */
  repeated?: Set<number>;
  /** Quellzeile für Hinweise (Zeilennummer in der Datei). */
  line: (index: number) => number;
}
export interface VimcarResult {
  items: VimcarItem[];
  /** Zeilen, die in einer mehrtägigen Reise aufgegangen sind: Zeilenindex → Index der Reise. */
  merged: Map<number, number>;
  /** Zusätzliche Hinweise je Reise (Trip.id) – bleiben an der Reise stehen, bis sie bearbeitet wird. */
  notes: Map<string, string[]>;
}

export const MEHRTAEGIG = "Mehrtägige Reise aus Vimcar zusammengefasst – Übernachtung und Mahlzeiten prüfen.";
const PROJECT = /^\d{2}\.\d{4}(?:\s|$)/;
const text = (v: unknown) => String(v ?? "").trim();
const hhmm = (min: number) => `${Math.floor(min / 60)}:${String(Math.round(min) % 60).padStart(2, "0")}`;
const clock = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(Math.floor(min) % 60).padStart(2, "0")}`;
/** Angefangene Minuten aufrunden wie `minutesBetween`: 8:00:01 bleibt „mehr als 8 Stunden“. Erst auf ganze Sekunden, damit Rechenreste keine Minute ergeben. */
const fullMinutes = (min: number) => Math.ceil(Math.round(min * 60) / 60);
const round3 = (n: number) => Math.round(n * 1000) / 1000;
const dateDe = (iso: string) => iso.split("-").reverse().join(".");

interface Place { address: string; coord?: [number, number] }
function place(row: Record<string, unknown>, end: boolean): Place {
  const raw = text(row[end ? "End Koordinate" : "Start Koordinate"]).split(",").map((part) => Number(part.trim()));
  const coord = raw.length === 2 && raw.every((n) => Number.isFinite(n)) && (raw[0] || raw[1]) ? raw as [number, number] : undefined;
  return { address: text(row[end ? "End Adresse" : "Start Adresse"]), coord };
}

/** Projekt und Kunde aus „Geschäftspartner/in“ und „Firma“. */
export function vimcarProject(partner: string, company: string) {
  const p = PROJECT.test(partner), c = PROJECT.test(company);
  const order = c ? company : p ? partner : "";
  const customer = p && c && partner !== company ? partner : [p ? "" : partner, c ? "" : company].filter(Boolean).join(" · ");
  const note = p && c && partner !== company
    ? `Zwei Projektangaben in Vimcar: „${partner}“ und „${company}“ – übernommen ist „${company}“.`
    : p && company && /schaden/i.test(company) ? `Vimcar nennt Projekt „${partner}“ und zusätzlich „${company}“ – bitte Projekt prüfen.` : "";
  // Ohne Projektnummer und ohne Schadenbezug (Werkstatt, Labor, Besprechung): bewusst keinem Projekt zugeordnet.
  const noProject = !order && !/schaden/i.test(`${partner} ${company}`);
  return { order, customer, note, noProject };
}

export function refineVimcar(rows: Record<string, unknown>[], input: VimcarItem[], h: VimcarHelpers): VimcarResult {
  const tripAt = new Map(input.map((item) => [item.index, item.trip]));
  const notes = new Map<string, string[]>();
  const note = (trip: Trip, value: string) => notes.set(trip.id, [...(notes.get(trip.id) || []), value]);
  const merged = new Map<number, number>();
  const label = (row: Record<string, unknown>) => `${text(row["Geschäftspartner/in"])}|${text(row.Firma)}`;

  // 1. Projekt und Kunde
  for (const [index, trip] of tripAt) {
    const found = vimcarProject(text(rows[index]["Geschäftspartner/in"]), text(rows[index].Firma));
    trip.order = found.order; trip.customer = found.customer;
    if (found.noProject) trip.noProject = true;
    if (found.note) note(trip, found.note);
  }

  // Wohnung und erste Tätigkeitsstätte stehen in der Datei: die zwei häufigsten Enden der Arbeitsweg-Fahrten (ein Tankstopp
  // oder die Kita auf dem Arbeitsweg kommt seltener vor) und der Ort, an dem das Auto am häufigsten über Nacht steht.
  // Dazu die Adressen aus den Einstellungen, falls hinterlegt.
  const same = (a: Place, b: Place) => a.coord && b.coord
    ? Math.hypot((a.coord[0] - b.coord[0]) * 111_000, (a.coord[1] - b.coord[1]) * 111_000 * Math.cos(a.coord[0] * Math.PI / 180)) < 200
    : !!a.address && !!b.address && h.sameLocation(a.address, b.address);
  const frequent = (places: Place[], take: number, min: number) => {
    const groups: { place: Place; count: number }[] = [];
    for (const p of places) { if (!p.coord && !p.address) continue; const g = groups.find((x) => same(x.place, p)); if (g) g.count++; else groups.push({ place: p, count: 1 }); }
    return groups.filter((g) => g.count >= min).sort((a, b) => b.count - a.count).slice(0, take).map((g) => g.place);
  };
  const lastOfDay = new Map<string, Record<string, unknown>>();
  for (const row of rows) { const d = h.date(row); if (d && !(h.minutes(row, "start") < h.minutes(lastOfDay.get(d) || row, "start"))) lastOfDay.set(d, row); }
  const bases: Place[] = [
    ...frequent(rows.filter((row) => h.kind(row) === "erste Tätigkeitsstätte").flatMap((row) => [place(row, false), place(row, true)]), 2, 1),
    ...frequent([...lastOfDay.values()].map((row) => place(row, true)), 1, 2),
    ...(h.known || []).filter(Boolean).map((address) => ({ address })),
  ];
  const isBase = (p: Place) => bases.some((b) => same(b, p));

  // Zeilen in zeitlicher Reihenfolge (Vimcar exportiert so; trotzdem nicht darauf verlassen).
  const order = rows.map((_, index) => index).filter((i) => !h.repeated?.has(i) && h.date(rows[i]) && Number.isFinite(h.minutes(rows[i], "start")))
    .sort((a, b) => h.date(rows[a]).localeCompare(h.date(rows[b])) || h.minutes(rows[a], "start") - h.minutes(rows[b], "start") || a - b);
  const business = (i: number) => tripAt.has(i) && h.kind(rows[i]) === "dienstlich";

  // 2. Mehrtägige Reisen: aufeinanderfolgende Betriebsfahrten mit derselben Angabe über einen Datumswechsel,
  //    bei dem das Auto nicht an Wohnung oder erster Tätigkeitsstätte stand.
  const multiDays = new Set<string>();
  for (let a = 0; a < order.length; a++) {
    if (!business(order[a])) continue;
    let b = a;
    while (b + 1 < order.length && business(order[b + 1]) && label(rows[order[b + 1]]) === label(rows[order[a]])) {
      const nightAtBase = h.date(rows[order[b]]) !== h.date(rows[order[b + 1]]) && isBase(place(rows[order[b]], true));
      if (nightAtBase) break;
      b++;
    }
    const run = order.slice(a, b + 1);
    const firstDate = h.date(rows[run[0]]), lastDate = h.date(rows[run.at(-1)!]);
    if (firstDate !== lastDate) {
      const first = tripAt.get(run[0])!, last = tripAt.get(run.at(-1)!)!;
      // Rückkehr nach Mitternacht: Die Reise endet am Ankunftstag der letzten Fahrt, nicht an deren Abfahrtstag.
      const returnDate = last.endDate && last.endDate > lastDate ? last.endDate : lastDate;
      const lastOfFirstDay = run.filter((i) => h.date(rows[i]) === firstDate).at(-1)!;
      const partner = text(rows[run[0]]["Geschäftspartner/in"]);
      const target = partner.match(/^\d{2}\.\d{4}\s+(.+)$/)?.[1] || partner.match(/^Neuer (?:Brand)?schaden\s+(.+)$/i)?.[1] || tripAt.get(lastOfFirstDay)!.destination;
      const legs = run.map((i) => tripAt.get(i)!);
      const trip: Trip = { ...first,
        endDate: returnDate, endTime: last.endTime, destination: target, kmEnd: last.kmEnd,
        businessKm: round3(legs.reduce((sum, t) => sum + t.businessKm, 0)),
        totalKm: round3(legs.reduce((sum, t) => sum + (t.totalKm || 0), 0)) || undefined,
        driveMinutes: legs.reduce((sum, t) => sum + (t.driveMinutes || 0), 0) || undefined,
        standMinutes: undefined, overnight: true,
        notes: `Mehrtägige Reise, aus ${run.length} Vimcar-Fahrten zusammengefasst (Zeilen ${h.line(run[0])}–${h.line(run.at(-1)!)}): ` +
          legs.map((t) => `${dateDe(t.date).slice(0, 5)} ${t.startTime.slice(0, 5)} ${t.startPlace} → ${t.destination}${t.notes ? ` (${t.notes})` : ""}`).join("; "),
      };
      note(trip, MEHRTAEGIG);
      for (const i of run.slice(1)) { merged.set(i, run[0]); tripAt.delete(i); }
      tripAt.set(run[0], trip);
      for (let d = new Date(`${firstDate}T12:00:00Z`); d.toISOString().slice(0, 10) <= returnDate; d = new Date(d.getTime() + 86_400_000)) multiDays.add(d.toISOString().slice(0, 10));
    }
    a = b;
  }

  // 3. Zwischenhalt an Wohnung oder erster Tätigkeitsstätte zwischen zwei Betriebsfahrten eines Tages:
  //    Die Abwesenheit ohne diese Zeit wird als „Manuelle Abwesenheit (Min.)“ an der ersten Reise des Tages eingetragen.
  const days = new Map<string, number[]>();
  for (const i of order) days.set(h.date(rows[i]), [...(days.get(h.date(rows[i])) || []), i]);
  for (const [date, day] of days) {
    if (multiDays.has(date)) continue;
    const trips = day.filter(business);
    if (trips.length < 2) continue;
    const first = trips[0], last = trips.at(-1)!;
    const total = h.minutes(rows[last], "end") - h.minutes(rows[first], "start");
    let pause = 0; const halts: string[] = [];
    for (let k = day.indexOf(first); k < day.indexOf(last); k++) {
      const end = place(rows[day[k]], true);
      if (!isBase(end)) continue;
      const from = h.minutes(rows[day[k]], "end"), to = h.minutes(rows[day[k + 1]], "start");
      if (!(to > from)) continue;
      pause += to - from; halts.push(`${clock(from)}–${clock(to)}`);
    }
    if (!pause || !(total > 0)) continue;
    const trip = tripAt.get(first)!;
    const shorter = Math.max(0, fullMinutes(total - pause));
    trip.manualAbsenceMinutes = shorter;
    trip.notes = [trip.notes, `Abwesenheit ohne Zwischenhalt an Wohnung/erster Tätigkeitsstätte (${halts.join(", ")}): ${hhmm(shorter)} Std. statt ${hhmm(fullMinutes(total))} Std.`].filter(Boolean).join(" · ");
  }

  return { items: [...tripAt.entries()].sort((a, b) => a[0] - b[0]).map(([index, trip]) => ({ index, trip })), merged, notes };
}
