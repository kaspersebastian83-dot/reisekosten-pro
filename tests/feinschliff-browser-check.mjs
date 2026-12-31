// Feinschliff 1.22.0: Beträge bleiben wie getippt, Verwerfen fragt, schneller zweiter Klick zählt nicht, Meldungen verdecken
// keine Speichern-Knöpfe, „ausgezahlt“/„storniert“ fragt. Vorher `npm run build`. Nur erfundene Daten.
// PLAYWRIGHT_MODULE=/pfad/zu/playwright node tests/feinschliff-browser-check.mjs [Teil des Namens]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve('dist');
const TYPEN = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer(async (req, res) => {
  try {
    const file = path.resolve(root, decodeURIComponent(new URL(req.url, 'http://x').pathname).slice('/reisekosten-pro/'.length) || 'index.html');
    if (!file.startsWith(root + '/')) throw Error();
    const body = await readFile(file); res.writeHead(200, { 'Content-Type': TYPEN[path.extname(file)] || 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/reisekosten-pro/`;
const starten = (sprache) => chromium.launch({ args: [`--lang=${sprache}`], env: { ...process.env, LANGUAGE: sprache, LANG: `${sprache}.UTF-8` } });
const [deutsch, englisch] = await Promise.all([starten('de'), starten('en-US')]);
const HANDY = { viewport: { width: 390, height: 760 }, isMobile: true, hasTouch: true }, PC = { viewport: { width: 1366, height: 768 } };
const oeffnen = async (optionen = PC, browser = deutsch) => {
  const context = await browser.newContext({ timezoneId: 'Europe/Berlin', locale: 'de-DE', serviceWorkers: 'block', ...optionen });
  await context.route(/https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const page = await context.newPage(); page.setDefaultTimeout(8000);
  page.fehler = []; page.on('pageerror', (e) => page.fehler.push(e.message)); page.on('dialog', (d) => { page.fehler.push(`Browserdialog: ${d.message()}`); void d.dismiss(); });
  await page.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'));
  await page.goto(url + '?demo=1'); await page.getByRole('heading', { name: 'Monatsübersicht', exact: true }).waitFor();
  return page;
};
const state = (page) => page.evaluate(() => new Promise((ok, no) => { const r = indexedDB.open('reisekosten-pro', 1); r.onerror = () => no(r.error); r.onsuccess = () => { const g = r.result.transaction('state').objectStore('state').get('main'); g.onsuccess = () => { r.result.close(); ok(g.result); }; }; }));
const warte = async (page, fn, text) => { for (let i = 0; i < 60; i++) { const s = await state(page); if (s && fn(s)) return s; await page.waitForTimeout(50); } throw Error(`Nicht gespeichert: ${text}`); };
const nav = async (page, name) => { const menue = page.getByRole('button', { name: 'Menü öffnen', exact: true }); if (await menue.isVisible()) await menue.click(); await page.locator('.sidebar nav').getByRole('button', { name: new RegExp(`^${name}`) }).click(); };
const bestand = async (page, fn, arg) => {
  await nav(page, 'Datensicherung'); await page.getByRole('button', { name: 'Demo-Daten laden', exact: true }).click(); await warte(page, (s) => s.trips.length, 'Demo');
  await page.evaluate(([f, a]) => new Promise((ok, no) => { const r = indexedDB.open('reisekosten-pro', 1); r.onsuccess = () => { const t = r.result.transaction('state', 'readwrite'), o = t.objectStore('state'), g = o.get('main'); g.onsuccess = () => { const s = g.result; new Function('s', 'a', f)(s, a); o.put(s, 'main'); }; t.oncomplete = () => { r.result.close(); ok(); }; t.onerror = () => no(t.error); }; }), [fn, arg]);
  await page.reload(); await page.getByRole('heading', { name: 'Monatsübersicht', exact: true }).waitFor();
};
const LEER = 's.trips=[];s.expenses=[];s.statements=[];s.receiptInbox=[];s.changes=[];s.merchantRules=[];';
const monat = (page, wert) => page.locator('.month-picker input').fill(wert);
const kosten = async (page) => { await page.getByRole('button', { name: 'Sonstige Kosten erfassen', exact: true }).click(); await page.locator('.modal').waitFor(); };
const knopf = (page, name) => page.getByRole('button', { name, exact: true });
const frage = (page) => page.getByRole('alertdialog');
/** Zwei echte Drücke an derselben Stelle. */
const doppelt = async (page, ziel, pause = 120) => {
  await ziel.scrollIntoViewIfNeeded(); const b = await ziel.boundingBox(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
  const druck = () => page.context().browser() && page.touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y);
  await druck(); await page.waitForTimeout(pause); await druck(); await page.waitForTimeout(250);
};
const frei = (a, b) => a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1 || a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1;
const bildDaten = (page, text) => page.evaluate((t) => { const c = document.createElement('canvas'); c.width = 300; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 200); x.fillStyle = '#222'; x.fillText(t, 20, 40); return c.toDataURL('image/jpeg'); }, text);
const jpg = async (page) => ({ name: 'beispiel.jpg', mimeType: 'image/jpeg', buffer: Buffer.from((await bildDaten(page, 'Beispiel')).split(',')[1], 'base64') });

const PRUEFUNGEN = {
  async 'Beträge bleiben wie getippt (deutscher und englischer Browser)'() {
    await Promise.all([deutsch, englisch].map(async (browser) => {
      const page = await oeffnen(PC, browser); await monat(page, '2026-07');
      const eingeben = async (text, erwartet, anzeige) => {
        const vorher = (await state(page))?.expenses.length || 0;
        await kosten(page); const feld = page.getByLabel('Brutto (€)', { exact: true });
        await feld.click(); await page.keyboard.type(text, { delay: 15 });
        await page.getByLabel('Beschreibung', { exact: true }).fill(`Beispiel ${vorher}`);
        assert.equal(await feld.inputValue(), anzeige);
        const b = await feld.boundingBox(); await feld.click(); await page.mouse.move(b.x + 40, b.y + 15);
        for (let i = 0; i < 3; i++) { await page.mouse.wheel(0, 100); await page.waitForTimeout(30); }
        assert.equal(await feld.inputValue(), anzeige, 'Mausrad ändert nichts');
        await knopf(page, 'Speichern & fertig').click();
        const s = await warte(page, (x) => x.expenses.length === vorher + 1, text);
        assert.equal(s.expenses.at(-1).gross, erwartet, text);
      };
      await eingeben('1.234,50', 1234.5, '1.234,50'); await eingeben('12.50', 12.5, '12,50'); await eingeben('149', 149, '149,00');
      // Unlesbares wird nie gespeichert
      await kosten(page); await page.getByLabel('Brutto (€)', { exact: true }).fill('12,5,0'); await knopf(page, 'Speichern & fertig').click();
      assert.match(await page.locator('.form-problem').innerText(), /Betrag nicht lesbar/); assert.equal((await state(page)).expenses.length, 3);
      assert.deepEqual(page.fehler, []); await page.context().close();
    }));
  },
  async 'Beträge: Beleg, Kilometer und Tarif'() {
    const page = await oeffnen(); await bestand(page, LEER); await monat(page, '2026-07');
    await page.locator('.month-entry-workspace').getByRole('button', { name: /Beleg fotografieren/ }).first().click();
    const fenster = page.locator('.receipt-capture'); await fenster.locator('input[type=file]').first().setInputFiles({ name: 'beispiel.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 Beispiel') });
    await fenster.getByLabel('Betrag (€)', { exact: true }).fill('2.345,60'); await fenster.getByLabel('Datum', { exact: true }).fill('2026-07-03');
    await knopf(page, 'Bestätigen & Ausgabe anlegen').click();
    assert.equal((await warte(page, (s) => s.expenses.length === 1, 'Beleg')).expenses[0].gross, 2345.6);
    await nav(page, 'Einstellungen'); const tarif = page.locator('.tariff-table > div').first().locator('input').last();
    await tarif.fill('14,5x'); await knopf(page, 'Einstellungen speichern').click();
    await page.locator('.toast', { hasText: 'nicht lesbar' }).waitFor(); assert.notEqual((await state(page)).settings.tariffs[0].amount, 14.5);
    await tarif.fill('14,50'); await knopf(page, 'Einstellungen speichern').click(); await warte(page, (s) => s.settings.tariffs[0].amount === 14.5, 'Tarif');
    assert.deepEqual(page.fehler, []); await page.context().close();
  },
  async 'Verwerfen fragt nur nach Eingaben: Kosten und Reise'() {
    const page = await oeffnen(); await monat(page, '2026-07'); const fenster = page.locator('.modal');
    await kosten(page); await page.mouse.click(8, 400); await fenster.waitFor({ state: 'detached' }); assert.equal(await frage(page).count(), 0, 'leer: keine Frage');
    for (const [oeffne, fuelle, feld, wert] of [
      [() => kosten(page), 'Beschreibung', 'Beschreibung', 'Beispiel'],
      [() => knopf(page, 'Dienstreise erfassen').first().click(), 'Reisegrund *', 'Reisegrund *', 'Beispiel'],
    ]) {
      await oeffne(); await fenster.getByLabel(fuelle, { exact: true }).fill(wert); await page.waitForTimeout(550);
      await page.mouse.click(8, 400); await frage(page).waitFor(); assert.match(await frage(page).innerText(), /Eingaben verwerfen\?/);
      assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Weiter bearbeiten');
      await knopf(page, 'Weiter bearbeiten').click(); assert.equal(await fenster.getByLabel(feld, { exact: true }).inputValue(), wert);
      await fenster.getByRole('button', { name: 'Schließen', exact: true }).click(); await frage(page).waitFor(); await page.keyboard.press('Escape');
      await frage(page).waitFor({ state: 'detached' }); assert.equal(await fenster.count(), 1, 'Escape = weiter bearbeiten');
      await fenster.getByRole('button', { name: 'Schließen', exact: true }).click(); await knopf(page, 'Verwerfen').click(); await fenster.waitFor({ state: 'detached' });
    }
    assert.deepEqual(page.fehler, []); await page.context().close();
  },
  async 'Verwerfen fragt: Belegfoto und Bürokasse am Handy'() {
    const page = await oeffnen(HANDY); page.touch = true; const datei = await jpg(page);
    await page.locator('.quick-bar').getByRole('button', { name: 'Belegfoto' }).tap(); const beleg = page.locator('.receipt-capture'); await beleg.waitFor();
    await beleg.getByRole('button', { name: 'Schließen' }).tap(); await beleg.waitFor({ state: 'detached' });
    await page.waitForTimeout(550); await page.locator('.quick-bar').getByRole('button', { name: 'Belegfoto' }).tap(); await beleg.locator('input[type=file]').first().setInputFiles(datei); await beleg.locator('.receipt-preview img').waitFor();
    await beleg.getByRole('button', { name: 'Schließen' }).tap(); assert.match(await frage(page).innerText(), /Belegfoto/); await page.waitForTimeout(550);
    await knopf(page, 'Weiter bearbeiten').tap(); assert.equal(await beleg.locator('.receipt-preview img').count(), 1);
    await beleg.getByRole('button', { name: 'Schließen' }).tap(); await knopf(page, 'Verwerfen').tap(); await beleg.waitFor({ state: 'detached' });
    await page.evaluate(() => localStorage.setItem('spesenkit-buerokasse', '1')); await page.reload();
    await page.getByRole('radio', { name: 'Bürokasse' }).last().tap(); await page.getByLabel('Geld in der Kasse (gezählt)').fill('200'); await knopf(page, 'Kassenbuch beginnen').tap(); await page.getByTestId('kassenstand').waitFor();
    await knopf(page, 'Ausgabe mit Beleg').tap(); const kasse = page.getByRole('dialog', { name: 'Ausgabe buchen' }); await kasse.getByLabel('Betrag').fill('18,50'); await page.waitForTimeout(550);
    await page.touchscreen.tap(200, 12); await frage(page).waitFor(); await knopf(page, 'Weiter bearbeiten').tap(); assert.equal(await kasse.getByLabel('Betrag').inputValue(), '18,50');
    await kasse.getByRole('button', { name: 'Schließen' }).tap(); await knopf(page, 'Verwerfen').tap(); await kasse.waitFor({ state: 'detached' });
    assert.deepEqual(page.fehler, []); await page.context().close();
  },
  async 'Einstellungen: Änderungen verwerfen'() {
    const page = await oeffnen(); await nav(page, 'Einstellungen'); const firma = page.getByLabel('Firma', { exact: true }); const vorher = await firma.inputValue();
    assert.equal(await knopf(page, 'Änderungen verwerfen').count(), 0); await firma.fill('Muster GmbH');
    await nav(page, 'Auswertungen'); await page.locator('.toast', { hasText: 'zuerst speichern' }).waitFor(); assert.equal(await page.locator('.toast.fehler').count(), 1);
    await knopf(page, 'Änderungen verwerfen').click(); assert.equal(await firma.inputValue(), vorher);
    await nav(page, 'Auswertungen'); await page.getByRole('heading', { name: 'Auswertungen', exact: true }).first().waitFor();
    assert.deepEqual(page.fehler, []); await page.context().close();
  },
  async 'Zweiter Klick: Beleg-Eingang, neue Version'() {
    await Promise.all([120, 400].map(async (pause) => {
      const page = await oeffnen();
      await bestand(page, LEER + `const mk=(i,m,g)=>({id:'in'+i,receipt:{id:'r'+i,name:'b'+i+'.jpg',type:'image/jpeg',size:10,hash:'h'+i,dataUrl:a[i-1]},capturedAt:'2026-07-0'+i+'T10:00:00Z',status:'erkannt',suggestion:{date:'2026-07-0'+i,merchant:m,gross:g,vatRate:19,category:'Parken',confidence:80,rawText:'x',noTrip:true},paymentType:'privat vorgestreckt',notes:''});s.receiptInbox=[mk(1,'Parkhaus A',18.5),mk(2,'Parkhaus B',9),mk(3,'Parkhaus C',4)];s.settings.staffRole='innendienst';`, await Promise.all(['A', 'B', 'C'].map((t) => bildDaten(page, t)))); await monat(page, '2026-07');
      await knopf(page, 'Nacheinander zuordnen').click(); await page.waitForTimeout(550);
      await doppelt(page, knopf(page, 'Bestätigen & Ausgabe anlegen'), pause);
      assert.match(await page.locator('.receipt-capture .eyebrow').innerText(), /beleg 2 von 3/i); assert.equal((await state(page)).expenses.length, 1);
      await page.waitForTimeout(550); await doppelt(page, knopf(page, 'Nur im Eingang speichern'), pause); assert.match(await page.locator('.receipt-capture .eyebrow').innerText(), /beleg 3 von 3/i);
      // Danach zählt ein ruhiger Klick wieder
      await page.waitForTimeout(550); await knopf(page, 'Bestätigen & Ausgabe anlegen').click(); await warte(page, (s) => s.expenses.length === 2, 'dritter Beleg');
      await page.locator('.receipt-capture').waitFor({ state: 'detached' });
      await page.waitForTimeout(550); await doppelt(page, page.getByRole('button', { name: /^(Spesenabrechnung|Abrechnung) erstellen$/ }).first(), pause); assert.equal((await state(page)).statements.length, 1);
      await page.waitForTimeout(550); await doppelt(page, knopf(page, 'Neue Version erstellen'), pause); assert.equal((await state(page)).statements.length, 2);
      assert.deepEqual(page.fehler, []); await page.context().close();
    }));
  },
  async 'Zweiter Tipp: hinter „Speichern & fertig“ öffnet sich nichts'() {
    const page = await oeffnen(HANDY); page.touch = true; await monat(page, '2026-07');
    for (const [name, anteil] of [['links', .2], ['rechts', .8]]) {
      await kosten(page); await page.getByLabel('Brutto (€)', { exact: true }).fill('12'); await page.getByLabel('Beschreibung', { exact: true }).fill(name); await page.waitForTimeout(550);
      const b = await knopf(page, 'Speichern & fertig').boundingBox(); const x = b.x + b.width * anteil, y = b.y + b.height / 2;
      for (let i = 0; i < 3; i++) { await page.touchscreen.tap(x, y); await page.waitForTimeout(150); }
      assert.equal(await page.locator('.modal, .receipt-capture').count(), 0, name); await page.waitForTimeout(550);
    }
    assert.equal((await state(page)).expenses.length, 2);
    // Dasselbe Element mehrfach (Monat weiter) und zwei Haken nebeneinander bleiben schnell bedienbar
    await page.locator('.quick-bar').getByRole('button', { name: 'Neue Reise' }).tap(); const haken = page.locator('.meal-days input');
    await haken.nth(0).tap(); await haken.nth(1).tap(); assert.deepEqual([await haken.nth(0).isChecked(), await haken.nth(1).isChecked()], [true, true]);
    assert.deepEqual(page.fehler, []); await page.context().close();
  },
  async 'Meldungen: über den Knöpfen, Feld markiert'() {
    await Promise.all([HANDY, { ...HANDY, viewport: { width: 360, height: 640 } }, PC, { viewport: { width: 1280, height: 720 } }].map(async (ansicht) => {
      const page = await oeffnen(ansicht), breite = ansicht.viewport.width; await monat(page, '2026-07'); const leiste = page.locator('.modal-actions');
      const nichtVerdeckt = async (woran) => { const t = await page.locator('.toast').boundingBox(); assert.ok(t.y >= 0, 'Meldung im Bild');
        for (const k of await page.locator('.modal-actions button, .receipt-capture > footer button, .quick-bar button').all()) { const b = await k.boundingBox(); if (b) assert.ok(frei(t, b), `${breite} ${woran}: Meldung verdeckt „${await k.innerText()}“ ${JSON.stringify([t, b])}`); } };
      await kosten(page); assert.equal(await page.locator('.form-problem').count(), 0, 'vor dem Speichern kein Tadel');
      await knopf(page, 'Speichern & fertig').click();
      assert.equal((await leiste.locator('.form-problem').innerText()).trim(), 'Bitte den Betrag eingeben.');
      const brutto = page.getByLabel('Brutto (€)', { exact: true }); assert.equal(await brutto.getAttribute('aria-invalid'), 'true'); assert.equal(await page.locator('.toast').count(), 0);
      const b = await brutto.boundingBox(), l = await leiste.boundingBox(); assert.ok(b.y > 0 && b.y + b.height <= l.y + 1, 'Feld sichtbar');
      await brutto.fill('12'); await page.locator('.form-problem').waitFor({ state: 'detached' }); assert.equal(await brutto.getAttribute('aria-invalid'), null);
      await knopf(page, 'Speichern & nächste').click(); await page.locator('.toast', { hasText: 'weiter mit der nächsten' }).waitFor(); await page.waitForTimeout(300); await nichtVerdeckt('nach „nächste“');
      assert.equal(await page.locator('.form-problem').count(), 0, 'nächste Position beginnt ohne Tadel'); await knopf(page, 'Abbrechen').click(); await page.waitForTimeout(300); await nichtVerdeckt('Übersicht');
      // Reise: der Grund steht am Knopf
      await page.waitForTimeout(550); await (breite < 760 ? page.locator('.quick-bar').getByRole('button', { name: 'Neue Reise' }) : knopf(page, 'Dienstreise erfassen').first()).click();
      assert.equal(await page.locator('.form-problem').count(), 0);
      await page.getByLabel('Projekt *', { exact: true }).fill('26.0123 Musterstadt'); await page.getByLabel('Reisegrund *', { exact: true }).fill('Beispiel'); await page.getByLabel('Rückkehr Uhrzeit *', { exact: true }).fill('07:00');
      assert.equal((await leiste.locator('.form-problem').textContent()).trim(), 'Die Rückkehr muss nach der Abfahrt liegen.'); 
      // Am PC steht der Grund schon sichtbar in der rechten Spalte.
      const grund = await (breite <= 900 ? leiste.locator('.form-problem') : page.locator('.trip-errors')).boundingBox(); assert.ok(grund && grund.y > 0 && grund.y + grund.height <= ansicht.viewport.height, 'Grund im Bild');
      assert.equal(await page.getByLabel('Rückkehr Uhrzeit *', { exact: true }).getAttribute('aria-invalid'), 'true'); assert.equal(await knopf(page, 'Speichern & fertig').isDisabled(), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'kein Überlauf');
      assert.deepEqual(page.fehler, []); await page.context().close();
    }));
  },
  async 'Abgeschlossene Abrechnung: ausgezahlt und storniert fragen'() {
    const page = await oeffnen(); await bestand(page, "s.trips=s.trips.filter(t=>['d1','d2'].includes(t.id)).map(t=>({...t,order:'26.0123 Musterstadt',warnings:[],status:'geprüft'}));s.expenses=[];s.settings.profileName='Test';"); await monat(page, '2026-07');
    await page.getByRole('button', { name: /^(Spesenabrechnung|Abrechnung) erstellen$/ }).first().click(); const status = page.getByLabel('Abrechnungsstatus', { exact: true });
    await status.selectOption('zur Freigabe eingereicht'); await warte(page, (s) => s.statements[0].status === 'zur Freigabe eingereicht', 'Entwurf ohne Frage'); assert.equal(await frage(page).count(), 0);
    await knopf(page, 'Monatsabrechnung abschließen').click(); const abschluss = page.locator('.closing-dialog'); for (const h of await abschluss.locator('input[type=checkbox]').all()) await h.check(); await knopf(page, 'Verbindlich abschließen').click(); await warte(page, (s) => s.statements[0].locked, 'Abschluss');
    await abschluss.waitFor({ state: 'detached' });
    await status.focus(); await page.keyboard.press('ArrowDown'); await frage(page).waitFor(); assert.match(await frage(page).innerText(), /ausgezahlt/i); await knopf(page, 'Nicht ändern').click();
    await status.selectOption('storniert'); assert.match(await frage(page).innerText(), /Abrechnung stornieren\?[\s\S]*Juli 2026, Version 1[\s\S]*nicht zurücknehmen/); await page.keyboard.press('Escape'); await frage(page).waitFor({ state: 'detached' });
    assert.equal((await state(page)).statements[0].status, 'freigegeben');
    await status.selectOption('ausgezahlt'); await knopf(page, 'Als ausgezahlt markieren').click(); await warte(page, (s) => s.statements[0].status === 'ausgezahlt', 'ausgezahlt');
    await status.selectOption('storniert'); await knopf(page, 'Stornieren').click(); await warte(page, (s) => s.statements[0].status === 'storniert', 'storniert');
    assert.deepEqual(page.fehler, []); await page.context().close();
  },
};
const nur = process.argv.slice(2); let fehler = 0; const offen = Object.entries(PRUEFUNGEN).filter(([name]) => !nur.length || nur.some((n) => name.includes(n)));
// Drei gleichzeitig: schnell genug, ohne dass Zeitabstände (120 ms zwischen zwei Klicks) verschwimmen.
await Promise.all([0, 1, 2].map(async () => { for (let p; (p = offen.shift());) { try { await p[1](); console.log('PASS', p[0]); } catch (e) { fehler++; console.log('FAIL', p[0], '\n ', String(e.stack || e).split('\n').slice(0, 9).join('\n  ')); } } }));
await Promise.all([deutsch.close(), englisch.close()]); server.close(); process.exitCode = fehler ? 1 : 0;
