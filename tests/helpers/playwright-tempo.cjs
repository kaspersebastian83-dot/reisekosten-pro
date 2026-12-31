// Klicken im Tempo eines Menschen: Seit 1.22.0 zählt ein zweiter Klick an derselben Stelle nicht, wenn er schneller als eine
// halbe Sekunde kommt (lib/second-click.ts). Prüfungen klicken schneller und träfen sonst zufällig genau diesen Schutz.
// Vor jedem Klick wird deshalb gewartet, bis der vorige auf derselben Seite 0,55 s her ist. Den Schutz selbst prüft
// tests/feinschliff-browser-check.mjs, dort ohne diese Bremse.
const echt = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const PAUSE_MS = 550, zuletzt = new WeakMap();
let gebremst = false;

function bremsen(page) {
  if (gebremst) return;
  gebremst = true;
  // Locator.click() und page.click() laufen beide über den Frame.
  const frame = Object.getPrototypeOf(page.mainFrame());
  for (const name of ['click', 'tap', 'check', 'uncheck']) {
    const original = frame[name];
    frame[name] = async function (...a) {
      const seite = this.page(), rest = (zuletzt.get(seite) || 0) + PAUSE_MS - performance.now();
      if (rest > 0) await new Promise((r) => setTimeout(r, rest));
      try { return await original.apply(this, a); } finally { zuletzt.set(seite, performance.now()); }
    };
  }
}

function gebremsterBrowser(browser) {
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (...a) => {
    const context = await newContext(...a);
    context.on('page', bremsen);
    return context;
  };
  return browser;
}

module.exports = new Proxy(echt, {
  get(ziel, name) {
    const engine = Reflect.get(ziel, name);
    if (!['chromium', 'firefox', 'webkit'].includes(name)) return engine;
    return { launch: async (...a) => gebremsterBrowser(await engine.launch(...a)), name: () => engine.name(), executablePath: () => engine.executablePath() };
  },
});
