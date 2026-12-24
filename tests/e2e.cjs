// Klickt alle Kurse und Missionen durch. Aufruf: node tests/e2e.cjs http://localhost:8080 gross|kind|klang|breiten [ordner-fuer-screenshots]
// Die vier Teile sind unabhängig und können parallel laufen.
const { chromium } = require('playwright');
(async () => {
  const [base = 'http://localhost:8080', part = 'gross', shots] = process.argv.slice(2);
  const b = await chromium.launch(); const bad = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, reducedMotion: 'reduce' }); const p = await ctx.newPage(); p.setDefaultTimeout(4000);
  p.on('pageerror', e => bad.push('JS: ' + e.message)); p.on('console', m => m.type() === 'error' && bad.push('Konsole: ' + m.text()));
  const shot = async n => shots && p.screenshot({ path: `${shots}/${n}.png`, fullPage: true });
  const go = async h => { await p.goto(base + '/#' + h); await p.waitForTimeout(150); };
  await go('start'); await shot('start');
  const N = { gross: { 'ep-133': 10, seqtrak: 10, 'fm-1': 8 }, kind: { 'ep-133': 4, seqtrak: 5, 'fm-1': 4 } };
  for (const mode of ['gross', 'kind'].filter(m => m === part)) {
    if (mode === 'kind') { await go('start'); await p.click('#mode'); await shot('kinder-start'); }
    for (const [slug, n] of Object.entries(N[mode])) {
      await go(slug); await shot(`${mode}-${slug}`);
      for (let l = 1; l <= n; l++) {
        await go(`${slug}-${l}`); if (l === 3) await shot(`${mode}-${slug}-3`);
        for (let s = 0; s < 12; s++) {
          for (let k = 0; k < 14; k++) {
            const id = await p.evaluate(() => document.querySelector('.want')?.dataset.id); if (!id) break;
            const box = await p.evaluate(i => { const g = document.querySelector(`#stage [data-id="${i}"]`); g.scrollIntoView({ block: 'center' }); const f = (g.querySelector('.face') || g).getBoundingClientRect(); return [f.x + f.width / 2, f.y + f.height / 2]; }, id);
            await p.mouse.move(...box); await p.mouse.down(); if (await p.evaluate(() => document.querySelector('#hint')?.textContent === 'Halten …')) await p.waitForTimeout(620); await p.mouse.up(); await p.waitForTimeout(8);
          }
          if (await p.evaluate(() => !!document.querySelector('.want'))) { bad.push(`${mode} ${slug} ${l} Schritt ${s + 1}: Trainer hängt`); break; }
          await p.click('#next'); if (await p.$('.fin')) break;
        }
        if (!await p.$('.fin')) bad.push(`${mode} ${slug} ${l}: kein Abschluss`);
      }
      await go(slug); const done = await p.$$eval('.lessons a.done', a => a.length); if (done !== n) bad.push(`${mode} ${slug}: ${done}/${n} gespeichert`);
    }
    for (const h of ['zusammen', 'spielen']) { await go(h); await shot(`${mode}-${h}`); }
  }
  if (part === 'kind') { const stars = await p.evaluate(() => JSON.parse(localStorage.musicm8).stars.fuchs); if (stars !== 13) bad.push('Sterne: ' + stars); }
  if (part === 'klang') {
    // Erzeugt jede Ansicht wirklich Ton? Misst den Ausschlag am Analyser.
    const peak = () => p.evaluate(async () => { const A = await import('./js/audio.js'), b = new Uint8Array(1024); let m = 0; for (let i = 0; i < 165; i++) { A.analyser()?.getByteTimeDomainData(b); for (const x of b) m = Math.max(m, Math.abs(x - 128)); await new Promise(r => setTimeout(r, 15)); } return m; });
    const tap = async id => { await p.evaluate(i => document.querySelector(`#stage [data-id="${i}"]`).scrollIntoView({ block: 'center' }), id); await p.locator(`#stage [data-id="${id}"] .face`).first().click({ force: true }); };
    const silent = async (n, want = true) => { const m = await peak(); if (want ? m < 5 : m > 2) bad.push(`Klang ${n}: Pegel ${m}`); };
    const lit = id => p.evaluate(i => document.querySelector(`#stage [data-id="${i}"]`).classList.contains('lit'), id);
    await go('ep-133'); for (const i of ['rec', 'p7', 'plus', 'plus', 'rec', 'p9', 'play']) await tap(i); await p.waitForTimeout(400); await silent('EP-Pattern'); await tap('play'); await p.waitForTimeout(700); await silent('EP nach Stopp', false);
    await go('ep-133'); for (const i of ['rec', 'p8']) await tap(i); if (!await lit('p8')) bad.push('EP: Step nicht gesetzt'); for (const i of ['erase', 'p8']) await tap(i); if (await lit('p8')) bad.push('EP: Löschen wirkt nicht');
    await go('seqtrak'); await tap('d2'); if (!await lit('d2')) bad.push('SEQTRAK: Step nicht gesetzt'); await tap('play'); await silent('SEQTRAK'); await go('start'); await p.waitForTimeout(700); await silent('nach Seitenwechsel', false);
    await go('fm-1'); for (const i of ['seq', 'rec', 'n0', 'n4', 'n7', 'rec']) await tap(i); await silent('FM-1 Sequencer'); await tap('seq'); await tap('arp'); await tap('n4'); await tap('n7'); await silent('FM-1 Arpeggio'); await tap('arp');
    await p.click('#lt'); await silent('FM-Labor'); await p.click('#lt');
    await go('zusammen'); await p.click('[data-run]'); await silent('Band'); await p.click('[data-run]'); await p.evaluate(() => document.querySelectorAll('#setups details').forEach(d => d.open = true)); await shot('setups');
    await go('spielen'); await p.click('[data-b="0"]'); await silent('Beat-Werkstatt'); await p.click('[data-run]'); await p.click('[data-f="sq"]'); await shot('quiz'); await p.click('#echo [data-go]'); await p.waitForTimeout(500); await silent('Echo');
    await p.emulateMedia({ colorScheme: 'dark' }); for (const h of ['start', 'fm-1', 'zusammen']) { await go(h); await shot('dunkel-' + h); }
  }
  if (part === 'breiten') for (const w of [360, 720]) { await p.setViewportSize({ width: w, height: 760 }); for (const kid of [0, 1]) { for (const h of ['start', 'ep-133', 'seqtrak', 'fm-1', 'fm-1-1', 'seqtrak-2', 'zusammen', 'spielen']) { await go(h); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) bad.push(`${w}px ${h}: ${o}px zu breit`); if (w === 360) await shot(`m-${kid ? 'kind' : 'gross'}-${h}`); } await p.click('#mode'); } }
  console.log(bad.length ? bad.join('\n') : part + ': alles in Ordnung'); await b.close(); process.exit(bad.length ? 1 : 0);
})();
