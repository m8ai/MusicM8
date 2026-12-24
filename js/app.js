import { createPanel, PANELS, control } from './panels.js';
import { createSim } from './sims.js';
import { parse, flatten, GROUPS, GROUP_LABEL } from './combo.js';
import * as A from './audio.js';
import ep from './data/ep.js'; import sq from './data/sq.js'; import fm from './data/fm.js';
import { ROLES, SETUPS, BEATS, KID_BEATS, SHOP, DUO } from './data/together.js';

const DEV = { ep, sq, fm }, LIST = [ep, sq, fm], bySlug = s => LIST.find(d => d.slug === s);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const view = $('#view');

/* ---------- Gespeicherter Zustand (nur in diesem Browser) ---------- */
const KEY = 'musicm8';
const st = Object.assign({ kids: false, kid: 'fuchs', done: {}, stars: {}, voice: false, fw: 16, have: {}, mate: 'eule' }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* privater Modus */ } };
const who = () => st.kids ? st.kid : 'gross';
const isDone = (d, i) => !!st.done[who()]?.[d + i];
const setDone = (d, i) => { const o = st.done[who()] ||= {}, fresh = !o[d + i]; o[d + i] = 1; if (fresh && st.kids) star(); save(); };
const star = () => { st.stars[st.kid] = (st.stars[st.kid] || 0) + 1; save(); header(); };
const lessons = d => st.kids ? d.kids : d.lessons;
// Lektionen mit fw gelten nur für eine FM-1-Firmware. Der Index bleibt fest, damit Links und Fortschritt stimmen.
const fits = x => !x.fw || x.fw === st.fw;
const shown = d => lessons(d).map((l, i) => ({ l, i, p: l.pos ?? i })).filter(x => fits(x.l)).sort((a, b) => a.p - b.p);
const count = d => shown(d).filter(x => isDone(d.id, x.i)).length;
const fwPick = () => `<fieldset class="seg"><legend>Firmware auf deinem FM-1</legend>${[[16, 'V16'], [15, 'bis V15']].map(([v, n]) => `<label><input type="radio" name="fw" value="${v}" ${st.fw === v ? 'checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>`;
const onFw = f => $$('[name=fw]').forEach(x => x.onchange = () => { st.fw = +x.value; save(); f(); });

/* ---------- Vorlesen ---------- */
const canSpeak = 'speechSynthesis' in window;
function say(txt) { if (!canSpeak) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'de-DE'; u.rate = .92; const v = speechSynthesis.getVoices().find(v => v.lang.startsWith('de')); if (v) u.voice = v; speechSynthesis.speak(u); } catch { /* nicht verfügbar */ } }
const autoSay = t => { if (st.kids && st.voice) say(t); };
const hush = () => { if (canSpeak) speechSynthesis.cancel(); };

/* ---------- Figuren und Zeichen ---------- */
const FACES = {
  fuchs: ['Fuchs', '#f45a22', '<path d="M14 20 24 6l12 12h8L56 6l10 14-2 24-24 24-24-24z" fill="#f45a22"/><path d="M16 44 40 68l24-24-14-2-10 10-10-10z" fill="#fff"/><circle cx="30" cy="36" r="4"/><circle cx="50" cy="36" r="4"/><circle cx="40" cy="62" r="5"/>'],
  eule: ['Eule', '#8a5bd6', '<path d="M14 12q26 12 52 0v34q0 22-26 24Q14 68 14 46z" fill="#8a5bd6"/><circle cx="29" cy="34" r="12" fill="#fff"/><circle cx="51" cy="34" r="12" fill="#fff"/><circle cx="30" cy="35" r="5"/><circle cx="50" cy="35" r="5"/><path d="m34 45 6 10 6-10z" fill="#ffc61a"/>'],
  wal: ['Wal', '#2f86d9', '<path d="M8 44q0-26 30-26 28 0 28 26 0 20-28 20Q8 64 8 44z" fill="#2f86d9"/><path d="M12 50q24 12 50 0-4 14-24 14-22 0-26-14z" fill="#fff"/><path d="M62 30q2-12 12-14-2 14-10 20z" fill="#2f86d9"/><circle cx="24" cy="38" r="4"/><path d="M36 18q0-10-8-12M36 18q0-10 8-12" fill="none" stroke="#2f86d9" stroke-width="4" stroke-linecap="round"/>'],
  frosch: ['Frosch', '#3fae49', '<circle cx="25" cy="20" r="13" fill="#3fae49"/><circle cx="55" cy="20" r="13" fill="#3fae49"/><ellipse cx="40" cy="44" rx="32" ry="25" fill="#3fae49"/><circle cx="25" cy="19" r="7" fill="#fff"/><circle cx="55" cy="19" r="7" fill="#fff"/><circle cx="26" cy="20" r="3.5"/><circle cx="54" cy="20" r="3.5"/><path d="M20 46q20 18 40 0" fill="none" stroke="#17181a" stroke-width="4" stroke-linecap="round"/>'],
};
const face = (k, s = 48) => `<svg class="face-ico" width="${s}" height="${s}" viewBox="0 0 80 76" aria-hidden="true">${FACES[k][2]}</svg>`;
const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7.2.8-5.400 4.900 1.500 7.100L12 17.800 5.700 21.400l1.500-7.100L1.800 9.400 9 8.600z"/></svg>';
const CHECK = '<svg class="check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SPEAK = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16 8.500q3 3.500 0 7M18.500 5.500q6 6.500 0 13" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>';
const speakBtn = () => canSpeak ? `<button class="round" data-say aria-label="Vorlesen">${SPEAK}</button>` : '';

/* ---------- Tastenkürzel als Chips ---------- */
function chips(dev, str) {
  const nm = t => GROUP_LABEL[t.id] || DEV[dev].names[t.id];
  const cap = (t, how) => `<b class="cap" style="${capColor(dev, t.id)}">${nm(t)}${how ? `<i>${how}</i>` : ''}</b>`;
  return parse(str).map(c => {
    const tap = t => cap(t, t.turn ? (control(dev, t.id)?.type === 'slider' ? 'schieben' : 'drehen') : t.long ? 'lang drücken' : '');
    return `<span class="chord">${c.hold.map(t => cap(t, 'halten') + '<em>+</em>').join('')}${c.taps.map(tap).join('')}</span>`;
  }).join('<em class="then">dann</em>');
}
function capColor(dev, id) { const k = control(dev, (GROUPS[id] || [id])[0]); const f = k?.fill || '#26252a'; if (!/^#[0-9a-f]{6}$/i.test(f)) return ''; const n = parseInt(f.slice(1), 16), l = (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11; return `background:${f};color:${l > 135 ? '#17181a' : '#fff'}`; }

/* ---------- Kopfzeile ---------- */
function header() {
  document.body.classList.toggle('kids', st.kids);
  const h = location.hash.slice(1) || 'start', cur = h.startsWith('ep-133') ? 'ep-133' : h.startsWith('seqtrak') ? 'seqtrak' : h.startsWith('fm-1') ? 'fm-1' : h;
  $('#nav').innerHTML = [['start', 'Start'], ['ep-133', 'EP-133'], ['seqtrak', 'SEQTRAK'], ['fm-1', 'FM-1'], ['zusammen', st.kids ? 'Band' : 'Zusammen'], ['spielen', st.kids ? 'Spiele' : 'Üben']]
    .map(([k, l]) => `<a href="#${k}" ${k === cur ? 'aria-current="page"' : ''}>${l}</a>`).join('');
  const b = $('#mode'); b.setAttribute('aria-checked', st.kids);
  $('#who').innerHTML = st.kids ? `${face(st.kid, 34)}<span>${st.stars[st.kid] || 0}</span>${STAR}` : '';
}
$('#mode').onclick = () => { st.kids = !st.kids; save(); hush(); const h = location.hash.slice(1); if (/-\d+$/.test(h)) location.hash = h.replace(/-\d+$/, ''); else route(); };

/* ---------- Router ---------- */
let cleanup = [];
function route() {
  cleanup.forEach(f => f()); cleanup = []; A.clock.stop(); A.audio && A.analyser() && A.filter(1); hush(); header();
  const h = location.hash.slice(1), m = h.match(/^(ep-133|seqtrak|fm-1)(?:-(\d+))?$/);
  view.className = ''; window.scrollTo(0, 0);
  if (m) { const d = bySlug(m[1]), i = +m[2] - 1; return m[2] && lessons(d)[i] ? lesson(d, i) : device(d); }
  if (h === 'zusammen') return together(); if (h === 'spielen') return games(); home();
}
window.addEventListener('hashchange', route);

/* ---------- Start ---------- */
function home() {
  const field = d => { const n = count(d), L = shown(d), next = L.findIndex(x => !isDone(d.id, x.i)); return `<a class="field ${d.id}" href="#${d.slug}"><div class="ftext"><h2>${d.name}</h2><p>${st.kids ? d.kidIntro : d.kind + ' von ' + d.maker}</p>
<span class="prog" role="img" aria-label="${n} von ${L.length} geschafft">${L.map(x => `<i class="${isDone(d.id, x.i) ? 'on' : ''}"></i>`).join('')}</span><b class="go">${next < 0 ? 'Alles geschafft' : n ? 'Weiter: ' + L[next].l.t : 'Loslegen'}</b></div><div class="fpic" data-still="${d.id}"></div></a>`; };
  view.innerHTML = `${st.kids ? `<section class="band kidpick"><h1>Wer spielt heute?</h1><div class="faces">${Object.entries(FACES).map(([k, f]) => `<button data-kid="${k}" aria-pressed="${k === st.kid}">${face(k, 72)}<span>${f[0]}</span><small>${st.stars[k] || 0} ${STAR}</small></button>`).join('')}</div>${canSpeak ? `<label class="tick"><input type="checkbox" id="voice" ${st.voice ? 'checked' : ''}> Aufgaben automatisch vorlesen</label>` : ''}</section>`
    : `<section class="band lead"><h1>Drei Geräte, Knopf für Knopf</h1><p>Such dir ein Gerät aus. Du übst auf dem Nachbau im Browser oder machst jeden Schritt gleich am echten Gerät mit.</p></section>`}
<section class="fields">${LIST.map(field).join('')}</section>
<section class="band dark"><div class="split"><div><h2>${st.kids ? 'Die Geräte-Band' : 'Zu dritt klingt es nach Band'}</h2><p>${st.kids ? 'Tippe auf die Kacheln. Wer spielt mit?' : 'Einer trommelt, einer dirigiert, einer spielt Solo. Hör dir an, wie sich die Rollen ergänzen, und verkabele dann die echten Geräte.'}</p><a class="btn" href="#zusammen">${st.kids ? 'Zur großen Band' : 'Setups und Kabel'}</a></div><div id="mix"></div></div></section>
${st.kids ? '' : `<section class="band"><h2>Bevor die Kinder loslegen</h2><div class="cols"><div><h3>Leise anfangen</h3><p>Lautstärke vor dem Einschalten herunterdrehen, besonders mit Kopfhörern. Alle drei Geräte haben auch einen eingebauten Lautsprecher.</p></div>
<div><h3>K.O. II schützen</h3><p>Halte beim Einschalten MAIN. Im Sperrmodus darf alles ausprobiert werden, beim Neustart ist es wieder wie vorher.</p></div>
<div><h3>SEQTRAK schützen</h3><p>Er speichert automatisch. Sichere deine Projekte vorher in der App und gib den Kindern ein eigenes, etwa Projekt 8.</p></div>
<div><h3>FM-1 schützen</h3><p>Klänge überschreibt nur SAVE, bis V15 lang gedrückt, ab V16 über ein Menü. Patterns des Sequencers sichert es bis V15 von selbst.</p></div></div><p class="muted">Den Kindermodus schaltest du oben rechts ein. Er hat eigene Missionen zum Aufwärmen und für Profis, Aufgaben zu zweit, liest auf Wunsch vor und zählt Sterne für vier Figuren. Fortschritt bleibt nur in diesem Browser.</p></section>`}`;
  $$('[data-still]').forEach(n => n.append(createPanel(n.dataset.still, () => {}, { still: true }).el));
  $$('[data-kid]').forEach(b => b.onclick = () => { st.kid = b.dataset.kid; save(); A.ding(); route(); });
  if ($('#voice')) $('#voice').onchange = e => { st.voice = e.target.checked; save(); };
  mixer($('#mix'));
}

/* ---------- Gerät ---------- */
const infoOf = (d, id) => { const i = d.info[id] || d.info[Object.keys(GROUPS).find(g => d.info[g] && GROUPS[g].includes(id))]; return i[st.kids ? 1 : 0]; };
function mountPanel(d, host, { onEvent = () => {}, msg = () => {}, fw = st.fw } = {}) {
  let sim; const p = createPanel(d.id, e => {
    const r = onEvent(e); if (e.type === 'down') sim.down(e.id, { hold: r === 'hold' }); if (e.type === 'up') sim.up(e.id); if (e.type === 'turn') sim.turn(e.id, e.delta); if (e.type === 'tapknob') { if (r !== 'press' && !isPressKnob(d.id, e.id)) { p.spin(e.id, 1); sim.turn(e.id, 1); } } if (e.type === 'slide') sim.slide(e.id, e.value);
    onEvent({ type: 'after' });
  }, { names: d.names });
  host.append(p.el); sim = createSim(d.id, p, msg, { fw }); cleanup.push(() => { sim.stop(); sim.off?.(); p.destroy(); }); return { p, sim };
}
const isPressKnob = (dev, id) => dev === 'sq' && !/^(sk\d|fxk)$/.test(id);
const lessonList = (d, L, from = 0) => `<ol class="lessons">${L.map(({ l, i }, k) => `<li><a href="#${d.slug}-${i + 1}" class="${isDone(d.id, i) ? 'done' : ''}"><span class="num ${d.id}">${isDone(d.id, i) ? (st.kids ? STAR : CHECK) : from + k + 1}</span><span><b>${l.t}</b><small>${l.s.length} Schritte${l.min ? ', etwa ' + l.min + ' Minuten' : ''}</small></span></a></li>`).join('')}</ol>`;
function device(d) {
  const L = shown(d), easy = L.filter(x => !x.l.pro), pro = L.filter(x => x.l.pro);
  view.innerHTML = `<section class="band dev ${d.id}"><div class="devhead"><h1>${d.name}</h1><p>${st.kids ? d.kidIntro : d.intro}</p></div><div class="stage" id="stage"></div>
<div class="strip" aria-live="polite"><div id="strip"><b>${st.kids ? 'Drück irgendwo drauf!' : 'Frei spielen'}</b><span>${st.kids ? 'Jeder Knopf erzählt dir, was er kann.' : d.play}</span></div>${st.kids ? speakBtn() : ''}</div></section>
<section class="band"><h2>${st.kids ? 'Zum Aufwärmen' : 'Kurs'}</h2>${d.id === 'fm' && !st.kids ? `${fwPick()}<p class="muted">Nicht sicher? Blättere in GLO mit SELECT bis zur letzten Seite: Ab V16 steht dort die Version. ${st.fw === 16 ? 'Was V16 ändert, stammt aus den Versionshinweisen von M-VAVE. Ein Handbuch zu V16 gibt es offenbar noch nicht, deshalb bleiben einzelne Knöpfe offen.' : 'Vor einem Update auf V16 eigene Klänge sichern oder notieren. Einen Export zum Computer gibt es erst mit V16.'}</p>` : ''}${lessonList(d, easy)}${pro.length ? `<h2 class="gap">Profi-Missionen</h2>${lessonList(d, pro, easy.length)}` : ''}</section>
${d.id === 'fm' && !st.kids ? '<section class="band tint" id="lab"></section>' : ''}
${st.kids ? '' : `<section class="band ${d.id === 'fm' ? '' : 'tint'}"><div class="rowhead"><h2>Spickzettel</h2><input id="q" type="search" placeholder="Suchen, etwa kopieren" aria-label="Spickzettel durchsuchen"></div><div class="cheats" id="cheats"></div><p class="muted">Quelle: ${[d.source, d.source2].filter(Boolean).map(s => `<a href="${s[1]}">${s[0]}</a>`).join(' und ')}</p></section>`}
<section class="band ${d.id}"><h2>${st.kids ? 'Finde den Knopf' : 'Kennst du dich aus?'}</h2><div id="quiz"><button class="btn" id="qgo">${st.kids ? 'Spiel starten' : 'Quiz starten'}</button></div></section>`;
  let cur = ''; const strip = $('#strip');
  mountPanel(d, $('#stage'), { onEvent: e => { if (e.type === 'down' && e.id !== cur) { cur = e.id; strip.innerHTML = `<b>${d.names[cur]}</b><span>${infoOf(d, cur)}</span>`; } }, msg: t => { strip.innerHTML = `<b>${d.names[cur] || ''}</b><span>${t}</span>`; } });
  const s = $('[data-say]', $('.strip')); if (s) s.onclick = () => say(strip.textContent);
  if ($('#cheats')) { const draw = q => { const f = q.trim().toLowerCase(), h = d.cheats.map(([t, r]) => [t, r.filter(([c, x, fw]) => fits({ fw }) && (!f || (x + ' ' + t + ' ' + chips(d.id, c).replace(/<[^>]+>/g, ' ')).toLowerCase().includes(f)))]).filter(x => x[1].length); $('#cheats').innerHTML = h.map(([t, r]) => `<div><h3>${t}</h3><dl>${r.map(([c, x]) => `<dt>${chips(d.id, c)}</dt><dd>${x}</dd>`).join('')}</dl></div>`).join('') || '<p>Nichts gefunden. Versuch ein anderes Wort.</p>'; }; draw(''); $('#q').oninput = e => draw(e.target.value); }
  if ($('#lab')) lab($('#lab')); onFw(() => { const y = scrollY; route(); scrollTo(0, y); });
  $('#qgo').onclick = () => finder($('#quiz'), d);
}

/* ---------- Lektion ---------- */
function lesson(d, li) {
  const l = lessons(d)[li]; let i = 0;
  view.className = 'lesson'; view.innerHTML = `<section class="band dev ${d.id}"><div class="coach"><div class="coachtop"><a class="back" href="#${d.slug}">${d.name}</a><span class="dots">${l.s.map(() => '<i></i>').join('')}</span></div><h1>${l.t}</h1><div class="task" aria-live="polite"><p id="txt"></p>${speakBtn()}</div><div id="chips" class="chips"></div><p id="note" class="note"></p><div class="actions"><button class="btn ghost" id="prev">Zurück</button><button class="btn" id="next">Weiter</button><span id="hint"></span></div></div><div class="stage" id="stage"></div></section>${l.lab && !st.kids ? '<section class="band tint" id="lab"></section>' : ''}`;
  let queue = [], at = 0, timer = null; const hint = $('#hint'), next = $('#next');
  const { p, sim } = mountPanel(d, $('#stage'), { msg: () => {}, onEvent, fw: l.fw });
  const want = () => queue[at];
  const paint = () => { const w = want(); p.mark(w ? (w.ids.length > 1 ? w.ids : [w.id]) : []); $$('#chips .cap').forEach((c, n) => { c.classList.toggle('ok', n < at); c.classList.toggle('now', n === at); }); };
  const advance = () => { if (queue[at]?.release) setTimeout(() => sim.release(), 0); at++; if (at >= queue.length) { next.classList.add('pulse'); hint.textContent = st.kids ? 'Super!' : 'Passt.'; A.ding(); } paint(); };
  function onEvent(e) {
    const w = want(); if (!w || !e.id) { if (e.type === 'after' && l.s[i].lcd && d.id === 'ep') p.text('lcd', l.s[i].lcd); return; }
    const hit = w.ids.includes(e.id);
    if (e.type === 'up') { clearTimeout(timer); return; }
    if (!hit) { if (e.type === 'down') hint.textContent = `Das ist ${d.names[e.id]}. Gesucht: ${GROUP_LABEL[w.id] || d.names[w.id]}.`; return; }
    if (e.type === 'down') hint.textContent = '';
    if (w.turn) { if (['turn', 'tapknob', 'slide'].includes(e.type)) { advance(); } else if (e.type === 'down') return; return; }
    if (e.type !== 'down') return 'press';
    if (w.long) { hint.textContent = 'Halten …'; clearTimeout(timer); timer = setTimeout(() => { hint.textContent = ''; advance(); }, 550); return; }
    const h = w.held; queueMicrotask(advance); return h ? 'hold' : undefined;
  }
  const show = n => {
    i = n; const s = l.s[i]; queue = flatten(s.do); at = 0; hint.textContent = ''; next.classList.toggle('pulse', !queue.length);
    $('#txt').textContent = s.t; $('#chips').innerHTML = chips(d.id, s.do); $('#note').textContent = s.note || ''; $('#note').hidden = !s.note;
    $('#prev').disabled = !i; next.textContent = i === l.s.length - 1 ? 'Fertig' : 'Weiter'; $$('.dots i').forEach((x, k) => x.className = k < i ? 'on' : k === i ? 'cur' : ''); paint(); autoSay(s.t);
  };
  const finish = () => {
    setDone(d.id, li); A.cheer(); p.mark(); const L = shown(d), nx = L[L.findIndex(x => x.i === li) + 1];
    $('.coach').innerHTML = `<div class="fin">${st.kids ? `<div class="burst">${face(st.kid, 96)}${STAR.repeat(5)}</div>` : ''}<h1>${st.kids ? 'Geschafft! Ein Stern für dich.' : 'Lektion geschafft'}</h1><p>${st.kids ? 'Kannst du das auch auf dem echten Gerät?' : 'Jetzt lohnt sich ein Durchlauf am echten Gerät. Unten kannst du weiterspielen.'}</p><div class="actions">${nx ? `<a class="btn" href="#${d.slug}-${nx.i + 1}">${nx.l.t}</a>` : ''}<a class="btn ghost" href="#${d.slug}">Zur Übersicht</a></div></div>`; autoSay('Geschafft! Ein Stern für dich.');
  };
  next.onclick = () => i < l.s.length - 1 ? show(i + 1) : finish(); $('#prev').onclick = () => i && show(i - 1);
  const s = $('[data-say]'); if (s) s.onclick = () => say(l.s[i].t);
  if ($('#lab')) lab($('#lab')); show(0);
}

/* ---------- FM-Labor ---------- */
function lab(host) {
  host.innerHTML = `<div class="split lab"><div><h2>FM-Labor</h2><p>Zwei Operatoren reichen, um das Prinzip zu hören. Der Modulator verbiegt den Carrier. Zieh an den Reglern und halte den Ton.</p><label>Verhältnis Modulator zu Carrier <output id="lro"></output><input id="lr" type="range" min="0.5" max="8" step="0.05" value="2"></label><label>Stärke der Modulation <output id="lio"></output><input id="li" type="range" min="0" max="8" step="0.1" value="1.5"></label>
<div class="actions"><button class="btn" id="lt" aria-pressed="false">Ton an</button>${[['E-Piano', 1, 1.3], ['Glocke', 3.5, 2.6], ['Blech', 1, 4.5], ['Orgel', 2, .9], ['Metall', 1.4, 5]].map(([n, r, x]) => `<button class="btn ghost" data-r="${r}" data-x="${x}">${n}</button>`).join('')}</div></div>
<div class="scopes"><span>Modulator</span><svg viewBox="0 0 400 70" preserveAspectRatio="none"><path id="wm"/></svg><span>Carrier ohne Modulation</span><svg viewBox="0 0 400 70" preserveAspectRatio="none"><path id="wc"/></svg><span>Das hörst du</span><svg class="big" viewBox="0 0 400 140" preserveAspectRatio="none"><path id="wo"/></svg><p id="lx"></p></div></div>`;
  const r = $('#lr'), x = $('#li'); let tone = null;
  const path = (f, h) => Array.from({ length: 401 }, (_, i) => (i ? 'L' : 'M') + i + ' ' + (h / 2 - f(i / 400 * Math.PI * 6) * h * .42).toFixed(1)).join('');
  const up = () => { const R = +r.value, X = +x.value; $('#lro').textContent = R.toFixed(2).replace('.', ',') + ' : 1'; $('#lio').textContent = X.toFixed(1).replace('.', ','); $('#wm').setAttribute('d', path(t => Math.sin(R * t), 70)); $('#wc').setAttribute('d', path(Math.sin, 70)); $('#wo').setAttribute('d', path(t => Math.sin(t + X * Math.sin(R * t)), 140));
    $('#lx').textContent = X < .2 ? 'Fast reiner Sinus: weich und dumpf.' : (Math.abs(R - Math.round(R)) < .03 ? 'Ganzzahliges Verhältnis: harmonisch' : 'Krummes Verhältnis: glockig oder metallisch') + (X > 4 ? ', dazu sehr scharf.' : X > 2 ? ', deutlich obertonreich.' : ', mild.'); tone?.set?.(R, X); };
  r.oninput = x.oninput = up; const t = $('#lt'); const off = () => { tone?.(); tone = null; t.textContent = 'Ton an'; t.setAttribute('aria-pressed', false); };
  t.onclick = () => { if (tone) return off(); tone = A.fm(57, 0, 1, { ratio: +r.value, index: +x.value, hold: true, v: .5 }); t.textContent = 'Ton aus'; t.setAttribute('aria-pressed', true); };
  $$('[data-r]', host).forEach(b => b.onclick = () => { r.value = b.dataset.r; x.value = b.dataset.x; up(); if (!tone) A.fm(57, 0, .8, { ratio: +r.value, index: +x.value }); }); cleanup.push(off); up();
}

/* ---------- Quiz ---------- */
const EASY = { ep: ['play', 'rec', 'main', 'vol', 'slider', 'gA', 'gB', 'gC', 'gD', 'p1', 'p5', 'p9', 'shift', 'fx', 'sample', 'plus', 'minus'], sq: ['play', 'rec', 'kick', 'snare', 'clap', 'syn1', 'dx', 'smp', 'd1', 'd8', 'd16', 'volup', 'voldn', 'rep', 'all', 'mute'], fm: ['play', 'rec', 'arp', 'presets', 'master', 'octm', 'octp', 'home', 'power', 'save', 'k4', 'seq'] };
const ASK = {
  ep: [['Du willst einen Sound als Tonleiter spielen.', 'keys'], ['Du willst Swing einstellen. Welche Taste zuerst?', 'timing'], ['Womit nimmst du ein Geräusch auf?', 'sample'], ['Welche Taste hältst du für Punch-in-Effekte?', 'fx'], ['Welche Taste brauchst du für Commit zusammen mit SHIFT?', 'main'], ['Welche Gruppentaste macht mit SHIFT rückgängig?', 'gB'], ['Womit löschst du die Noten eines Pads?', 'erase'], ['Welche Taste öffnet mit SHIFT den Loop?', 'tempo'], ['Welches Pad legt den Fader auf das Tiefpassfilter?', 'p4']],
  sq: [['Welche Taste hältst du, um das Projekt zu wechseln?', 'project'], ['Womit wählst du auf Seite 1 einen neuen Klang?', 'sk1'], ['Du willst alle 11 Spuren zugleich umschalten.', 'all'], ['Wo stellst du ein, ob ein Effekt alles oder nur eine Spur trifft?', 'mssw'], ['Womit startest du eine Sample-Aufnahme?', 'recsmp'], ['Welche Taste senkt mit gehaltenem Step dessen Wahrscheinlichkeit?', 'mute'], ['Womit machst du ein Synth-Pattern 2 Takte lang?', 'barlen'], ['Welche Spur ist ein FM-Synth?', 'dx'], ['Womit setzt du den Effekt auf Minimum?', 'clrfx']],
  fm: [['Womit änderst du die Verschaltung der Operatoren?', 'algo'], ['Du willst auf Seite 2 des Modus.', 'select'], ['Welcher Knopf schaltet im FX-Modus den Effekt ein?', 'k4'], ['Wo stellst du den MIDI-Kanal ein?', 'glo'], ['Womit formst du Attack und Release?', 'env'], ['Welche Taste wählt im EDIT-Modus Operator 1?', 'n1'], ['Womit greifst du einen Effekt, um ihn zu verschieben?', 'sel'], ['Womit sorgst du für Vibrato?', 'lfo'], ['Welche Taste schaltet lange gedrückt Bluetooth?', 'home']],
};
const mix = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
function finder(host, d) {
  const qs = mix(st.kids ? EASY[d.id].map(id => [`Wo ist ${d.names[id]}?`, id]) : ASK[d.id]).slice(0, 5); let n = 0, ok = 0, miss = 0;
  host.innerHTML = `<div class="quiz"><div class="task"><p id="qt" aria-live="polite"></p>${speakBtn()}</div><p id="qa" class="note"></p><div id="qp"></div></div>`;
  let lock = false; const p = createPanel(d.id, e => {
    if (e.type !== 'down' || lock || n >= qs.length) return; const id = qs[n][1];
    if (e.id === id) { lock = true; if (!miss) ok++; A.ding(); p.mark(); p.lit(id, '#3ddc84'); p.q(id).classList.add('yes'); $('#qa').textContent = infoOf(d, id); setTimeout(() => { p.q(id).classList.remove('yes'); p.lit(id); n++; miss = 0; lock = false; ask(); }, st.kids ? 1200 : 2200); }
    else { miss++; A.nope(); $('#qa').textContent = `Das ist ${d.names[e.id]}.${miss > 1 ? ' Schau, wo es blinkt.' : ''}`; if (miss > 1) p.mark([id]); }
  }, { names: d.names });
  cleanup.push(p.destroy); $('#qp').append(p.el);
  const ask = () => { if (n < qs.length) { $('#qt').textContent = qs[n][0]; $('#qa').textContent = `Frage ${n + 1} von ${qs.length}`; autoSay(qs[n][0]); return; }
    A.cheer(); if (st.kids) star(); host.innerHTML = `<p class="score">${ok} von ${qs.length} auf Anhieb${st.kids ? ' ' + STAR : ''}</p><button class="btn">Noch eine Runde</button>`; $('button', host).onclick = () => finder(host, d); };
  ask(); $('[data-say]', host)?.addEventListener('click', () => say($('#qt').textContent));
}

/* ---------- Band-Mixer ---------- */
const CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
const PARTS = {
  ep: [['Beat', (s, t) => { if (s % 4 === 0) A.drum('kick', t); if (s % 8 === 4) A.drum('snare', t); }], ['Hi-Hat', (s, t) => s % 2 === 0 && A.drum('hat', t, s % 4 ? 1 : .6)], ['Geräusche', (s, t) => { if (s % 32 === 14) A.drum('laser', t, .8); if (s % 32 === 30) A.drum('boing', t, .8); }]],
  sq: [['Akkorde', (s, t) => s % 16 === 0 && CH[s / 16 % 4].forEach(n => A.tone('pad', n, t, 1.9))], ['Bass', (s, t) => [0, 3, 6, 10].includes(s % 16) && A.tone('bass', CH[(s / 16 | 0) % 4][0] - 24, t, .2)], ['Klatschen', (s, t) => s % 8 === 4 && A.drum('clap', t)]],
  fm: [['Glocken', (s, t) => s % 8 === 2 && A.fm(CH[(s / 16 | 0) % 4][(s / 8 | 0) % 3] + 24, t, .5, { ratio: 3.5, index: 1.8, v: .3 })], ['Arpeggio', (s, t) => s % 2 === 0 && A.fm(CH[(s / 16 | 0) % 4][(s / 2) % 3] + 12, t, .12, { ratio: 1, index: 1.4, v: .28 })], ['Solo', (s, t) => { const n = { 0: 76, 6: 74, 12: 72, 22: 69, 28: 72, 32: 67, 40: 72, 48: 74, 54: 71, 60: 67 }[s]; if (n) A.fm(n, t, .4, { ratio: 1, index: 3.2, v: .36, a: .02 }); }]],
};
let mixOn = new Set(['ep0', 'sq0']);
function mixer(host) {
  let run = false;
  host.className = 'mixer'; host.innerHTML = `${LIST.map(d => `<div class="mrow"><span>${d.name.replace('EP-133 ', '')}</span>${PARTS[d.id].map(([n], i) => `<button class="mpad ${d.id}" data-m="${d.id + i}" aria-pressed="${mixOn.has(d.id + i)}">${n}</button>`).join('')}</div>`).join('')}<div class="actions"><button class="btn" data-run>Start</button><label class="tempo">Tempo <output>100</output><input type="range" min="70" max="140" value="100" aria-label="Tempo in BPM"></label></div>`;
  const b = $('[data-run]', host), r = $('input', host);
  const go = () => { A.clock.bpm = +r.value; A.clock.start((s, t) => { for (const d of LIST) PARTS[d.id].forEach(([, f], i) => mixOn.has(d.id + i) && f(s, t)); }, s => host.classList.toggle('beat', s % 4 < 2), 64); run = true; b.textContent = 'Stopp'; };
  b.onclick = () => { if (run) { A.clock.stop(); run = false; b.textContent = 'Start'; host.classList.remove('beat'); } else go(); };
  r.oninput = () => { $('output', host).textContent = r.value; A.clock.bpm = +r.value; };
  $$('[data-m]', host).forEach(x => x.onclick = () => { const k = x.dataset.m; mixOn.has(k) ? mixOn.delete(k) : mixOn.add(k); x.setAttribute('aria-pressed', mixOn.has(k)); if (!run) go(); });
}

/* ---------- Zusammen ---------- */
function wires(s) {
  const W = 760, bw = 200, n = s.dev.length, ord = n === 3 ? ['sq', 'ep', 'fm'] : s.dev, gap = (W - n * bw) / (n - 1), X = Object.fromEntries(ord.map((d, i) => [d, i * (bw + gap)]));
  const fill = { ep: '#f45a22', sq: '#ffc61a', fm: '#2fc3b0' }, lanes = {};
  const lines = s.wires.map(([a, pa, b, pb, k]) => { const key = [a, b].sort().join(), l = lanes[key] = (lanes[key] ?? -1) + 1, y = 46 + l * 58, r = X[a] < X[b], x1 = r ? X[a] + bw : X[a], x2 = r ? X[b] : X[b] + bw, m = (x1 + x2) / 2, D = r ? 1 : -1;
    return `<path d="M${x1} ${y}H${x2 - D * 9}" stroke="currentColor" stroke-width="5" ${k === 'Audio' ? 'stroke-dasharray="3 9" stroke-linecap="round"' : ''}/><path d="M${x2} ${y}l${-14 * D}-8v16z" fill="currentColor"/><text x="${m}" y="${y - 10}" text-anchor="middle">${k}</text><g class="port"><text x="${X[a] + bw / 2}" y="${y + 42}" text-anchor="middle"></text></g>`; }).join('');
  const ports = {}; s.wires.forEach(([a, pa, b, pb]) => { const key = [a, b].sort().join(); (ports[a] ||= []).push(pa); (ports[b] ||= []).push(pb); });
  return `<div class="scroll"><svg class="wires" viewBox="0 0 ${W} 150" role="img" aria-label="${s.wires.map(w => `${DEV[w[0]].name} ${w[1]} an ${DEV[w[2]].name} ${w[3]}`).join(', ') || 'Keine Kabel'}">${lines}${ord.map(d => `<g><rect x="${X[d]}" y="8" width="${bw}" height="134" rx="12" fill="${fill[d]}"/><text x="${X[d] + bw / 2}" y="${ports[d] ? 52 : 82}" text-anchor="middle" font-size="22" font-weight="700" fill="#17181a">${DEV[d].name.replace('EP-133 ', '')}</text>${[...new Set(ports[d] || [])].map((p, i) => `<text x="${X[d] + bw / 2}" y="${80 + i * 20}" text-anchor="middle" font-size="15" fill="#17181a">${p}</text>`).join('')}</g>`).join('')}</svg></div>`;
}
function duo() {
  if (st.mate === st.kid) st.mate = Object.keys(FACES).find(k => k !== st.kid);
  const nm = k => FACES[k][0], host = $('#duo');
  host.innerHTML = `<h2>Aufgaben zu zweit</h2><p>${nm(st.kid)} spielt mit:</p><div class="mates">${Object.keys(FACES).filter(k => k !== st.kid).map(k => `<button data-mate="${k}" aria-pressed="${k === st.mate}">${face(k, 48)}<span>${nm(k)}</span></button>`).join('')}</div>
<div class="duos">${DUO.map((x, i) => { const ok = st.done[st.kid]?.['duo' + i] && st.done[st.mate]?.['duo' + i]; return `<article><h3><span class="dotsd">${x.dev.map(d => `<i class="${d}"></i>`).join('')}</span>${x.t}</h3><ol>${x.s.map(s => `<li>${s.replaceAll('{A}', nm(st.kid)).replaceAll('{B}', nm(st.mate))}</li>`).join('')}</ol><button class="btn" data-duo="${i}" ${ok ? 'disabled' : ''}>${ok ? STAR + ' Geschafft' : 'Geschafft: Sterne für beide'}</button></article>`; }).join('')}</div>`;
  $$('[data-mate]').forEach(b => b.onclick = () => { st.mate = b.dataset.mate; save(); duo(); });
  $$('[data-duo]').forEach(b => b.onclick = () => { for (const k of [st.kid, st.mate]) { const o = st.done[k] ||= {}, id = 'duo' + b.dataset.duo; if (!o[id]) { o[id] = 1; st.stars[k] = (st.stars[k] || 0) + 1; } } save(); header(); A.cheer(); duo(); });
}
function together() {
  if (st.kids) {
    view.innerHTML = `<section class="band dark kidband"><h1>Die Geräte-Band</h1><p>Tippe auf eine Kachel. Dann spielt sie mit. Noch mal tippen: Pause.</p><div id="mix"></div></section><section class="band"><h2>Mit den echten Geräten</h2><ol class="big"><li>Jeder nimmt sich ein Gerät.</li><li>Eine Person ist die Dirigentin oder der Dirigent und zählt: eins, zwei, drei, vier.</li><li>Erst spielt der K.O. II einen Beat. Dann kommt SEQTRAK dazu. Zum Schluss das <span class="nb">FM-1</span>.</li><li>Zeigt die Dirigentin oder der Dirigent auf dich, bist du ganz alleine dran. Solo!</li><li>Hand hoch heißt: alle Stopp.</li></ol></section><section class="band tint" id="duo"></section>`; duo(); mixer($('#mix')); return;
  }
  view.innerHTML = `<section class="band dark"><div class="split"><div><h1>Alle zusammen</h1><p>Ja, das ergibt Sinn: Die drei decken verschiedene Rollen ab und lassen sich per Klinke und MIDI verbinden. Probier die Rollenverteilung hier erst einmal aus.</p></div><div id="mix"></div></div></section>
<section class="band"><h2>Wer macht was?</h2><div class="cols three">${ROLES.map(([d, r, t]) => `<div class="role ${d}"><h3>${DEV[d].name}</h3><b>${r}</b><p>${t}</p></div>`).join('')}</div></section>
<section class="band"><h2>Einkaufsliste</h2><p>Hak ab, was du schon hast. Bei den Setups siehst du dann, was sofort geht.</p><ul class="shop">${SHOP.map(x => `<li><label><input type="checkbox" data-have="${x.id}" ${st.have[x.id] ? 'checked' : ''}><span><b>${x.t}</b>${x.opt ? ' <small>nur bei Bedarf</small>' : ''}<br>${x.d}</span></label></li>`).join('')}</ul><p class="muted">Das MIDI-Adapterkabel für SEQTRAK liegt dem Gerät bei. Achte bei MIDI-Kabeln auf „Typ A“: Typ B sieht gleich aus, ist aber anders verdrahtet.</p></section>
<section class="band tint"><h2>Setups</h2>${fwPick()}<p>Was steht vor dir?</p><div class="pick">${LIST.map(d => `<label class="tick"><input type="checkbox" id="has-${d.id}" value="${d.id}" checked> ${d.name}</label>`).join('')}</div><div id="setups"></div><p class="muted">Die Setups sind aus den Handbüchern abgeleitet, aber nicht an echten Geräten getestet.</p></section>`;
  mixer($('#mix')); const open = new Set(['ohne-kabel']);
  const ready = s => { const k = Object.entries(s.need); return !k.length ? '' : k.every(([a, n]) => SHOP.filter(x => x.kind === a && st.have[x.id]).length >= n) ? ', Kabel da' : ', Kabel fehlt'; };
  const draw = () => { const has = $$('.pick input:checked').map(x => x.value), l = SETUPS.filter(s => s.dev.every(d => has.includes(d)));
    $('#setups').innerHTML = l.map(s => `<details ${open.has(s.id) ? 'open' : ''} data-id="${s.id}"><summary><span class="dotsd">${s.dev.map(d => `<i class="${d}"></i>`).join('')}</span><b>${s.t}</b><small>${s.level}${ready(s)}</small></summary><p>${s.d}</p>${s.wires.length ? wires(s) : ''}<div class="setup"><div><h3>Kabel</h3><ul>${s.cables.map(c => `<li>${c}</li>`).join('')}</ul><h3>Aufpassen</h3><p>${s.watch}</p></div><ol>${s.steps.filter(x => fits({ fw: x[3] })).map(([d, c, t]) => `<li>${d ? `<span class="tag ${d}">${DEV[d].name}</span>` : ''}<span>${t}</span>${c ? `<div class="chips">${chips(d, c)}</div>` : ''}</li>`).join('')}</ol></div></details>`).join('') || '<p>Wähle mindestens zwei Geräte aus.</p>';
    $$('#setups details').forEach(x => x.ontoggle = () => x.open ? open.add(x.dataset.id) : open.delete(x.dataset.id)); };
  $$('.pick input').forEach(x => x.onchange = draw); onFw(draw); $$('[data-have]').forEach(x => x.onchange = () => { st.have[x.dataset.have] = x.checked; save(); draw(); }); draw();
}

/* ---------- Üben und Spiele ---------- */
function games() {
  const k = st.kids;
  view.innerHTML = `<section class="band sq"><h1>${k ? 'Beat bauen' : 'Beat-Werkstatt'}</h1><p>${k ? 'Mach Kästchen an und drück Start. Oder bau einen Beat nach!' : 'Bekannte Grooves im 16er-Raster. Die Nummern sind bei SEQTRAK die Drum-Tasten, die Zeile darunter ist die Position im Display des K.O. II.'}</p><div id="beat"></div></section>
<section class="band dark"><h2>Echo</h2><p>${k ? 'Hör gut zu und mach es nach. Jedes Mal wird es länger.' : 'Merkspiel fürs Gehör: Die Folge wird mit jeder Runde einen Schlag länger.'}</p><div id="echo"></div></section>
<section class="band"><h2>${k ? 'Finde den Knopf' : 'Bedien-Quiz'}</h2><div class="pickdev">${LIST.map(d => `<button class="btn ${d.id}" data-f="${d.id}">${d.name}</button>`).join('')}</div><div id="quiz"></div></section>`;
  beat($('#beat'), k); echo($('#echo'), k); $$('[data-f]').forEach(b => b.onclick = () => finder($('#quiz'), DEV[b.dataset.f]));
}
function beat(host, kid) {
  const n = kid ? 8 : 16, T = kid ? KID_BEATS : BEATS, rows = [['k', kid ? 'Bumm' : 'Kick', 'kick'], ['s', kid ? 'Tschak' : 'Snare', 'snare'], ['h', kid ? 'Tss' : 'Hi-Hat', 'hat']], g = { k: new Set(), s: new Set(), h: new Set() }; let goal = null, run = false, won = false;
  host.className = 'beat ' + (kid ? 'eight' : 'sixteen');
  host.innerHTML = `<div class="actions presets">${T.map((b, i) => `<button class="btn ghost" data-b="${i}">${b.t}${b.d ? `<small>${b.d}</small>` : ''}</button>`).join('')}</div><div class="scroll"><div class="grid" style="--n:${n}"><span></span>${Array.from({ length: n }, (_, i) => `<span class="nr">${i + 1}${kid ? '' : `<small>1.${(i / 4 | 0) + 1}.${i % 4 + 1}</small>`}</span>`).join('')}${rows.map(([r, l]) => `<b>${l}</b>${Array.from({ length: n }, (_, i) => `<button class="cell ${r} ${(i / 4 | 0) % 2 ? 'alt' : ''}" data-r="${r}" data-i="${i + 1}" aria-pressed="false" aria-label="${l} ${i + 1}"></button>`).join('')}`).join('')}</div></div><div class="actions"><button class="btn" data-run>Start</button><button class="btn ghost" data-clear>Leeren</button><span id="bmsg" aria-live="polite">${kid ? '' : 'Wähle einen Groove oder setze eigene Schläge.'}</span></div>`;
  const cells = $$('.cell', host), draw = () => { cells.forEach(c => { c.setAttribute('aria-pressed', g[c.dataset.r].has(+c.dataset.i)); c.classList.toggle('goal', !!goal && goal[c.dataset.r].includes(+c.dataset.i)); }); };
  const go = () => { A.clock.bpm = kid ? 90 : 100; const len = 16; A.clock.start((s, t) => { const i = kid ? (s % 2 ? 0 : s / 2 + 1) : s + 1; if (i) rows.forEach(([r, , d]) => g[r].has(i) && A.drum(d, t)); }, s => { const i = kid ? (s >> 1) + 1 : s + 1; cells.forEach(c => c.classList.toggle('cur', +c.dataset.i === i)); }, len); run = true; $('[data-run]', host).textContent = 'Stopp'; };
  const halt = () => { A.clock.stop(); run = false; $('[data-run]', host).textContent = 'Start'; cells.forEach(c => c.classList.remove('cur')); };
  cells.forEach(c => c.onclick = () => { const s = g[c.dataset.r], i = +c.dataset.i; s.has(i) ? s.delete(i) : (s.add(i), run || A.drum(rows.find(r => r[0] === c.dataset.r)[2], 0)); draw();
    if (goal && !won && rows.every(([r]) => goal[r].length === g[r].size && goal[r].every(x => g[r].has(x)))) { won = true; goal = null; star(); A.cheer(); $('#bmsg').innerHTML = STAR + ' Genau so! Drück Start.'; autoSay('Genau so! Drück Start.'); draw(); } });
  $$('[data-b]', host).forEach(b => b.onclick = () => { const x = T[b.dataset.b]; if (kid) { goal = x; won = false; for (const r in g) g[r].clear(); const m = `${x.t}: Drück alle Kästchen mit Punkt.`; $('#bmsg').textContent = m; autoSay(m); } else { for (const r in g) g[r] = new Set(x[r]); $('#bmsg').textContent = `${x.t}: ${x.d}`; if (!run) go(); } draw(); });
  $('[data-run]', host).onclick = () => run ? halt() : go(); $('[data-clear]', host).onclick = () => { for (const r in g) g[r].clear(); goal = null; draw(); };
}
function echo(host, kid) {
  const S = [['kick', 'ep', 'Bumm'], ['snare', 'sq', 'Tschak'], ['clap', 'fm', 'Klatsch'], ['bell', 'w', 'Bling']]; let seq = [], pos = 0, live = false, dead = false; cleanup.push(() => { dead = true; });
  host.className = 'echo'; host.innerHTML = `<div class="epads">${S.map((s, i) => `<button class="epad ${s[1]}" data-e="${i}">${s[2]}</button>`).join('')}</div><div class="actions"><button class="btn" data-go>Start</button><span aria-live="polite" id="emsg"></span></div>`;
  const pads = $$('.epad', host), msg = $('#emsg'), flash = i => { pads[i].classList.add('on'); setTimeout(() => pads[i].classList.remove('on'), 260); A.drum(S[i][0], 0); };
  const round = () => { live = false; pos = 0; seq.push(Math.random() * 4 | 0); msg.textContent = 'Zuhören …'; A.clock.stop(); seq.forEach((x, i) => setTimeout(() => dead || flash(x), 700 + i * (kid ? 620 : 460))); setTimeout(() => { live = true; msg.textContent = 'Jetzt du!'; }, 700 + seq.length * (kid ? 620 : 460)); };
  $('[data-go]', host).onclick = e => { seq = []; e.target.textContent = 'Neu starten'; round(); };
  pads.forEach((p, i) => p.onpointerdown = () => { flash(i); if (!live) return; if (seq[pos] === i) { if (++pos === seq.length) { live = false; msg.textContent = `${seq.length} geschafft!`; if (kid && seq.length % 4 === 0) star(); setTimeout(() => dead || round(), 700); } } else { live = false; A.nope(); msg.textContent = `Fast! Du hast ${seq.length - 1} geschafft.`; } });
  pads.forEach((p, i) => p.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); p.onpointerdown(); } });
}

route();
// Offline-Betrieb, wo der Browser es erlaubt (eigene Domain mit https oder localhost)
if ('serviceWorker' in navigator && /^(https:|http:\/\/localhost)/.test(location.origin + '') && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
