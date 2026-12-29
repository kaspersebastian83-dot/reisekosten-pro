import { useMemo } from 'react';
import { AlertTriangle, Car, ReceiptText } from 'lucide-react';
import type { AppState, StatementData } from '../lib/types';
import { filterTimeline, monthTimeline, timelineFilterLabels, type TimelineEntry, type TimelineFilter } from '../lib/month-timeline';
import { DayDetails } from './calculation-details';
import { paymentLabel, withoutTripNeeded } from '../lib/receipt-linking';
import { sendStatusLabel, type SendStatus } from './uebergabe';
import { anzahl } from './shared';

const euro = (value: number) => value.toLocaleString('de-DE', {style: 'currency', currency: 'EUR'});
const dayLabel = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('de-DE', {weekday: 'short', day: '2-digit', month: '2-digit'});
const short = (date: string) => `${date.slice(8, 10)}.${date.slice(5, 7)}.`;

/** Kompakte Monatsansicht: je Tag eine Zeile mit Verpflegung, darunter je Reise/Kostenposition eine Zeile. Klick bearbeitet. */
export function MonthTimeline({state, month, statement, edit, startTrip, filter = null, setFilter, sendStatus}: {
  /** Handy: Stand der Übergabe an den PC je Eintrag (app/uebergabe.tsx); am PC nicht gesetzt. */
  sendStatus?: (id: string) => SendStatus | undefined;
  state: AppState; month: string; statement: StatementData;
  edit: (target: {kind: 'trip' | 'expense'; id: string}) => void;
  /** Leerer Monat: direkter Einstieg. */
  startTrip?: () => void;
  /** Aus „Prüfen“: nur passende Einträge zeigen. */
  filter?: TimelineFilter | null; setFilter?: (filter: TimelineFilter | null) => void;
}) {
  const allDays = useMemo(() => monthTimeline(state, month, statement), [state, month, statement]);
  const days = useMemo(() => filterTimeline(allDays, filter), [allDays, filter]);
  const rows = useMemo(() => new Map(statement.rows.map(row => [row.date, row])), [statement]);
  const counts = allDays.flatMap(d => d.entries).reduce((n, e) => e.kind === 'trip' ? (e.continued ? n : {...n, trips: n.trips + 1}) : {...n, expenses: n.expenses + 1}, {trips: 0, expenses: 0});
  // In der Detailzeile, nicht als eigenes Element: Neben Titel, Hinweis und Betrag ist auf dem Handy kein Platz für eine weitere Marke.
  const sent = (id: string) => { const s = sendStatus?.(id); return s ? <> · <span className={`timeline-sent ${s}`}>{sendStatusLabel[s]}</span></> : null; };
  // Der Knopf hat ein eigenes aria-label – der Stand muss dort stehen, sonst liest eine Vorlesehilfe ihn nicht vor.
  const sentName = (id: string) => { const s = sendStatus?.(id); return s ? `, ${sendStatusLabel[s]}` : ''; };
  const row = (entry: TimelineEntry) => {
    if (entry.kind === 'trip') {
      const t = entry.trip; const warnings = [...new Set(t.warnings)];
      const title = entry.continued ? `${t.destination || 'Dienstreise'} · Tag ${entry.dayOfTrip} von ${entry.days}` : `${t.startTime || '–'}–${t.endTime || '–'}${entry.days > 1 ? ` (bis ${short(t.endDate || t.date)})` : ''} · ${t.destination || 'Ziel fehlt'}`;
      const detail = entry.continued ? 'Fortsetzung der mehrtägigen Reise' : [t.purpose, t.order, t.businessKm ? `${t.businessKm.toLocaleString('de-DE')} km` : ''].filter(Boolean).join(' · ');
      return <button type="button" className={`timeline-entry trip${entry.continued ? ' continued' : ''}`} onClick={() => edit({kind: 'trip', id: t.id})} aria-label={`Dienstreise ${title} bearbeiten${entry.continued ? '' : sentName(t.id)}`}>
        <Car size={16} aria-hidden="true" />
        <span className="timeline-main"><b>{title}</b><small>{detail}{!entry.continued && sent(t.id)}</small></span>
        {warnings.length > 0 && <span className="timeline-flag" title={warnings.join(' · ')}><AlertTriangle size={14} aria-hidden="true" />{warnings.length === 1 ? 'Hinweis' : `${warnings.length} Hinweise`}</span>}
        {t.status === 'ungeprüft' || t.status === 'importiert' ? <span className="timeline-state">ungeprüft</span> : null}
      </button>;
    }
    const e = entry.expense; const trip = e.tripId ? state.trips.find(item => item.id === e.tripId) : undefined;
    const warnings = [...new Set(e.warnings)].filter(w => w !== 'Beleg fehlt');
    return <button type="button" className="timeline-entry expense" onClick={() => edit({kind: 'expense', id: e.id})} aria-label={`${e.category} ${e.description} bearbeiten${sentName(e.id)}`}>
      <ReceiptText size={16} aria-hidden="true" />
      <span className="timeline-main"><b>{e.category}{e.description ? ` · ${e.description}` : ''}</b><small>{[paymentLabel(e.paymentType), trip ? `Reise ${trip.destination || short(trip.date)}` : withoutTripNeeded(e, state.settings) ? (state.settings.staffRole === 'innendienst' ? '' : 'ohne Reise') : 'keiner Reise zugeordnet'].filter(Boolean).join(' · ')}{sent(e.id)}</small></span>
      {!e.receipt && <span className="timeline-flag">Beleg fehlt</span>}
      {warnings.length > 0 && <span className="timeline-flag" title={warnings.join(' · ')}><AlertTriangle size={14} aria-hidden="true" />{warnings.length === 1 ? 'Hinweis' : `${warnings.length} Hinweise`}</span>}
      <span className="timeline-amount">{e.currency && e.currency !== 'EUR' ? `${e.gross.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${e.currency}` : euro(e.gross)}</span>
    </button>;
  };
  return <section className="month-timeline" aria-label="Monat im Überblick">
    <h3>Monat im Überblick <small>{state.settings.staffRole === 'innendienst' && !counts.trips ? '' : `${counts.trips} ${counts.trips === 1 ? 'Dienstreise' : 'Dienstreisen'} · `}{counts.expenses} {counts.expenses === 1 ? 'Kostenposition' : 'Kostenpositionen'}</small></h3>
    {filter && <p className="timeline-filter" role="status">Gefiltert: <b>{timelineFilterLabels[filter]}</b> · {anzahl(days.flatMap(d => d.entries).length, 'Eintrag', 'Einträge')} <button type="button" className="link" onClick={() => setFilter?.(null)}>Alle anzeigen</button></p>}
    {filter && days.length === 0 ? <p className="muted">Keine passenden Einträge in diesem Monat.</p> : days.length === 0 ? <div className="timeline-empty"><p>Für diesen Monat ist noch nichts erfasst.</p>{startTrip && state.settings.staffRole !== 'innendienst' && <button className="ghost" onClick={startTrip}>Erste Dienstreise erfassen</button>}</div> :
      <ol className="timeline-days">{days.map(d => <li key={d.date} className="timeline-day">
        <div className="timeline-date"><b>{dayLabel(d.date)}</b>{d.allowance !== null && <small title={d.allowanceReason}>{d.allowance > 0 ? `Verpflegung ${euro(d.allowance)}` : 'keine Pauschale'}</small>}</div>
        <ul>{d.entries.map(entry => <li key={entry.kind === 'trip' ? `t-${entry.trip.id}` : `e-${entry.expense.id}`}>{row(entry)}</li>)}</ul>
        {d.allowance !== null && rows.get(d.date) && <div className="timeline-calc"><DayDetails day={rows.get(d.date)!} summary="Rechenweg" /></div>}
      </li>)}</ol>}
    {days.length > 0 && <p className="muted">Ein Klick auf eine Zeile öffnet sie zum Bearbeiten oder Löschen. Die Verpflegung je Tag stammt aus der Monatsberechnung (mehrere Reisen eines Tages teilen sich eine Pauschale).</p>}
  </section>;
}
