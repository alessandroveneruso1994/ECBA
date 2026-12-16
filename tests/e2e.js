/**
 * Test end-to-end nel browser (Chromium via Playwright):
 *
 *     node tests/e2e.js
 *
 * Il test serve da sé la cartella del progetto via HTTP, perché il service
 * worker non funziona da file://. Ogni scenario parte da un profilo pulito.
 * Il punteggio si verifica completando simulazioni intere, non rispondendo a
 * poche domande. Esce con codice 1 se un controllo fallisce o se la pagina
 * produce errori JavaScript.
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');

const ROOT = path.join(__dirname, '..');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json',
  '.woff2': 'font/woff2', '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
};

function serve() {
  return new Promise(function (resolve) {
    const server = http.createServer(function (req, res) {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(ROOT, path.normalize(p));
      if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
      fs.readFile(file, function (err, data) {
        if (err) { res.writeHead(404); return res.end('not found'); }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.listen(0, '127.0.0.1', function () { resolve(server); });
  });
}

const failures = [];
let checks = 0;
function check(label, ok, detail) {
  checks += 1;
  console.log((ok ? '  ok    ' : '  ERRORE ') + label + (detail !== undefined ? ' — ' + detail : ''));
  if (!ok) failures.push(label + (detail !== undefined ? ' — ' + detail : ''));
}

const jsErrors = [];
let browser, base;

async function newPage(options) {
  const context = await browser.newContext(options || {});
  const page = await context.newPage();
  page.on('pageerror', function (e) { jsErrors.push(e.message); });
  page.on('console', function (m) { if (m.type() === 'error') jsErrors.push(m.text()); });
  page.on('dialog', function (d) { d.accept(); });
  await page.goto(base + 'index.html');
  await page.waitForSelector('.mode-card');
  return { context, page };
}

/** Stato salvato della sessione in corso. */
function session(page) {
  return page.evaluate(function () { return JSON.parse(localStorage.getItem('ecba.session')); });
}

/** Posizione a schermo dell'opzione giusta (o di una sbagliata) per la domanda corrente. */
function positionFor(page, wantCorrect) {
  return page.evaluate(function (want) {
    const s = JSON.parse(localStorage.getItem('ecba.session'));
    const all = [].concat(window.ECBA_QUESTIONS, window.ECBA_EXAM_QUESTIONS, window.ECBA_TECHNIQUE_QUESTIONS, window.ECBA_COMPETENCY_QUESTIONS);
    const q = all.filter(function (x) { return x.id === s.questionIds[s.index]; })[0];
    const shown = window.Engine.displayOptions(s, q);
    for (let i = 0; i < shown.length; i++) {
      if ((shown[i].optionId === q.answer) === want) return i;
    }
    return -1;
  }, wantCorrect);
}

/**
 * Completa la sessione aperta. `plan(i)` dice per la domanda i se rispondere
 * giusto (true), sbagliato (false) o lasciarla in bianco (null).
 */
async function complete(page, plan) {
  const total = (await session(page)).questionIds.length;
  let expected = 0;
  for (let i = 0; i < total; i++) {
    const want = plan(i);
    if (want !== null) {
      await page.locator('#q-options .option').nth(await positionFor(page, want)).click();
      if (want) expected += 1;
    }
    await page.click('#btn-next');
  }
  await page.waitForSelector('#qgrid');
  await page.click('#btn-submit');
  await page.waitForSelector('#score-value');
  return { total, expected };
}

async function startExam(page) {
  await page.click('[data-mode="exam"]');
  await page.waitForSelector('.quiz');
}

async function goHome(page) {
  await page.goto(base + 'index.html');
  await page.waitForSelector('.mode-card');
}

async function scoreText(page) { return (await page.textContent('#score-value')).trim(); }

// ---------------------------------------------------------------------------

async function scenarioExams() {
  console.log('\n=== Simulazioni complete e punteggio ===');
  const { context, page } = await newPage();

  check('la home mostra la copertura dei nove domini', (await page.locator('#coverage-list .bar-row, #coverage-list > *').count()) >= 9);
  const simSize = await page.evaluate(function () { return window.ECBA_EXAM_QUESTIONS.length; });
  check('la home indica le domande della simulazione e quelle dell\'esercizio',
    (await page.textContent('#coverage-card')).indexOf('Totale: ' + simSize + ' domande per la simulazione e 278 per l\'esercizio per dominio') !== -1,
    simSize + ' domande per la simulazione');

  await startExam(page);
  const s0 = await session(page);
  const byDomain = await page.evaluate(function (ids) {
    const c = {};
    ids.forEach(function (id) {
      const q = window.ECBA_EXAM_QUESTIONS.filter(function (x) { return x.id === id; })[0];
      if (q) c[q.domain] = (c[q.domain] || 0) + 1;
    });
    return [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (d) { return c[d] || 0; }).join('/');
  }, s0.questionIds);
  check('la simulazione pesca 50 domande dal suo pool, nella distribuzione del blueprint',
    s0.questionIds.length === 50 && s0.questionIds.every(function (id) { return /^S\d-/.test(id); }) && byDomain === '10/7/3/5/5/5/5/5/5', byDomain);
  check('il timer è visibile e parte da 75 minuti', /^7[45]:\d\d$/.test((await page.textContent('#timer')).trim()), await page.textContent('#timer'));

  // Tutte giuste
  let r = await complete(page, function () { return true; });
  check('simulazione tutta giusta: 50/50', (await scoreText(page)) === '50/50', await scoreText(page));
  check('… sopra la soglia di riferimento', /Sopra la soglia/.test(await page.textContent('#score-verdict')));
  const rows = await page.locator('#domain-breakdown > *').allTextContents();
  check('… dettaglio sui nove domini, ciascuno pieno', rows.length === 9 && rows.every(function (t) { return /(\d+)\/\1 · 100%/.test(t); }), rows.length + ' righe');
  check('… nessuna activity statement da rivedere', /Nessun errore/.test(await page.textContent('#activity-breakdown')));

  // Tutte sbagliate, poi revisione delle risposte
  await goHome(page);
  await startExam(page);
  r = await complete(page, function () { return false; });
  check('simulazione tutta sbagliata: 0/50', (await scoreText(page)) === '0/50', await scoreText(page));
  check('… sotto la soglia di riferimento', /Sotto la soglia/.test(await page.textContent('#score-verdict')));
  check('… le activity statement sbagliate sono elencate con i rimandi di studio',
    (await page.locator('#activity-breakdown .weak-row').count()) > 0 && /Da studiare:/.test(await page.textContent('#activity-breakdown')));

  await page.click('#btn-review-answers');
  await page.waitForSelector('.quiz');
  const review = await page.evaluate(function () {
    const box = document.querySelector('#q-explain');
    const correctBtn = document.querySelector('#q-options .option.correct .key');
    const wrongBtn = document.querySelector('#q-options .option.incorrect');
    return {
      header: box.querySelector('h4').textContent,
      text: box.querySelector('.expl-text').textContent,
      letter: correctBtn ? correctBtn.textContent : null,
      wrong: !!wrongBtn,
      disabled: Array.prototype.every.call(document.querySelectorAll('#q-options .option'), function (b) { return b.disabled; })
    };
  });
  check('in revisione la spiegazione indica la lettera della risposta giusta mostrata a schermo',
    review.header === 'Sbagliata — la risposta corretta è ' + review.letter, review.header);
  check('… la risposta data è marcata come sbagliata e le opzioni sono bloccate', review.wrong && review.disabled);
  check('… nessun segnaposto {A}-{D} resta nel testo', !/\{[A-D]\}/.test(review.text));
  await page.click('#btn-grid');
  check('la panoramica di revisione segna 50 errori', (await page.locator('.qcell.incorrect').count()) === 50 &&
    /^0 corrette su 50/.test(await page.textContent('#grid-summary')), await page.textContent('#grid-summary'));

  // La soglia: 34 e 35 su 50
  await goHome(page);
  await startExam(page);
  await complete(page, function (i) { return i < 34; });
  check('34 giuste su 50: sotto la soglia', (await scoreText(page)) === '34/50' && /Sotto/.test(await page.textContent('#score-verdict')), await scoreText(page));
  await goHome(page);
  await startExam(page);
  await complete(page, function (i) { return i < 35; });
  check('35 giuste su 50: sopra la soglia', (await scoreText(page)) === '35/50' && /Sopra/.test(await page.textContent('#score-verdict')), await scoreText(page));

  // Risposte in bianco
  await goHome(page);
  await startExam(page);
  await complete(page, function (i) { return i % 5 === 0 ? true : null; });
  check('10 risposte giuste e 40 in bianco: 10/50', (await scoreText(page)) === '10/50', await scoreText(page));

  const hist = await page.evaluate(function () { return JSON.parse(localStorage.getItem('ecba.history') || '[]'); });
  check('lo storico registra le cinque simulazioni, la più recente in cima',
    hist.length === 5 && hist.map(function (h) { return h.correct; }).join(',') === '10,35,34,0,50',
    hist.map(function (h) { return h.correct; }).join(','));

  await context.close();
}

async function scenarioKeyboardAndResume() {
  console.log('\n=== Tastiera, ripresa e pool aggiornato ===');
  const { context, page } = await newPage();

  // Scorciatoie in esercizio: le opzioni mostrate sono rimescolate.
  await page.click('[data-mode="practice"]');
  await page.selectOption('#practice-count', '10');
  await page.locator('.domain-card').nth(0).click();
  await page.waitForSelector('.quiz');
  await page.keyboard.press('2');
  let s = await session(page);
  let shown = await page.evaluate(function (st) {
    const q = window.ECBA_QUESTIONS.filter(function (x) { return x.id === st.questionIds[st.index]; })[0];
    return window.Engine.displayOptions(st, q).map(function (o) { return o.optionId; });
  }, s);
  check('l\'esercizio per dominio usa ancora il suo pool, non quello della simulazione',
    s.questionIds.every(function (id) { return /^[AD]1-/.test(id); }), s.questionIds.slice(0, 3).join(', '));
  check('il tasto 2 sceglie la seconda opzione mostrata', s.answers[s.questionIds[0]] === shown[1], s.answers[s.questionIds[0]] + ' vs ' + shown[1]);
  check('… e in esercizio la spiegazione compare subito', await page.isVisible('#q-explain'));
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('c');
  s = await session(page);
  shown = await page.evaluate(function (st) {
    const q = window.ECBA_QUESTIONS.filter(function (x) { return x.id === st.questionIds[st.index]; })[0];
    return window.Engine.displayOptions(st, q).map(function (o) { return o.optionId; });
  }, s);
  check('freccia a destra, poi C sceglie la terza opzione mostrata', s.index === 1 && s.answers[s.questionIds[1]] === shown[2]);
  await page.keyboard.press('Control+d');
  check('Ctrl+D non viene preso per una risposta', (await session(page)).answers[s.questionIds[1]] === shown[2]);
  await page.keyboard.press('f');
  check('F segnala la domanda', (await session(page)).flagged[s.questionIds[1]] === true &&
    (await page.getAttribute('#btn-flag', 'aria-pressed')) === 'true');
  await page.keyboard.press('ArrowLeft');
  check('freccia a sinistra torna indietro', (await session(page)).index === 0);

  // Ripresa dopo una ricarica
  await goHome(page);
  await page.click('#btn-discard');
  await startExam(page);
  for (let i = 0; i < 5; i++) {
    await page.locator('#q-options .option').nth(await positionFor(page, true)).click();
    await page.click('#btn-next');
  }
  const before = await page.locator('#q-options .option .txt').allTextContents();
  await page.reload();
  await page.waitForSelector('#resume-card:not([hidden])');
  check('dopo la ricarica la home propone di riprendere: 5/50 risposte', /5\/50 risposte/.test(await page.textContent('#resume-detail')), await page.textContent('#resume-detail'));
  await page.click('#btn-resume');
  await page.waitForSelector('.quiz');
  check('la ripresa torna alla domanda 6 con le opzioni nello stesso ordine',
    (await page.textContent('#q-counter')).trim() === 'Domanda 6 di 50' &&
    JSON.stringify(await page.locator('#q-options .option .txt').allTextContents()) === JSON.stringify(before));

  // Sessione salvata prima che una domanda venisse ritirata dal pool
  await page.evaluate(function () {
    const st = JSON.parse(localStorage.getItem('ecba.session'));
    st.questionIds[49] = 'D1-99';
    st.optionOrder['D1-99'] = ['A', 'B', 'C', 'D'];
    st.answers['D1-99'] = 'A';
    localStorage.setItem('ecba.session', JSON.stringify(st));
  });
  await page.reload();
  await page.waitForSelector('#resume-card:not([hidden])');
  check('una domanda ritirata viene segnalata nella ripresa', /1 domanda ritirata dal pool/.test(await page.textContent('#resume-detail')), await page.textContent('#resume-detail'));
  await page.click('#btn-resume');
  await page.waitForSelector('.quiz');
  check('… e la sessione continua con le 49 rimaste', /di 49$/.test((await page.textContent('#q-counter')).trim()));
  await page.click('#btn-grid');
  await page.click('#btn-submit');
  await page.waitForSelector('#score-value');
  check('… la consegna si corregge su 49 domande con le 5 risposte date', (await scoreText(page)) === '5/49', await scoreText(page));

  await context.close();
}

async function scenarioReviewResetTopics() {
  console.log('\n=== Ripasso, sezioni trasversali, azzeramento ===');
  const { context, page } = await newPage();

  check('senza errori il ripasso è vuoto', await (async function () {
    await page.click('[data-mode="review"]');
    return /Nessun errore da rivedere/.test(await page.textContent('#view'));
  })());

  // Esercizio da 10: tutte giuste, una segnalata
  await goHome(page);
  await page.click('[data-mode="practice"]');
  await page.selectOption('#practice-count', '10');
  await page.locator('.domain-card').nth(1).click();
  await page.waitForSelector('.quiz');
  const flaggedId = (await session(page)).questionIds[0];
  await page.keyboard.press('f');
  await complete(page, function () { return true; });
  check('esercizio da 10 tutto giusto: 10/10', (await scoreText(page)) === '10/10');
  await goHome(page);
  await page.click('[data-mode="review"]');
  await page.waitForSelector('.quiz');
  const rs = await session(page);
  check('il ripasso propone la domanda segnalata anche se era giusta', rs.questionIds.length === 1 && rs.questionIds[0] === flaggedId, rs.questionIds.join(','));

  // Test sulle tecniche
  await goHome(page);
  await page.click('[data-mode="techniques"]');
  await page.click('#btn-topic-test');
  await page.waitForSelector('.quiz');
  const ts = await session(page);
  check('il test sulle tecniche ha 10 domande delle tecniche', ts.questionIds.length === 10 && ts.questionIds.every(function (id) { return /^T-/.test(id); }));
  await complete(page, function (i) { return i < 7; });
  check('test sulle tecniche: 7/10, con il dettaglio per tecnica e senza domini',
    (await scoreText(page)) === '7/10' && await page.isVisible('#ref-card') && !(await page.isVisible('#domain-card')) &&
    (await page.textContent('#ref-card-title')) === 'Risultato per tecnica');

  // Azzeramento
  await goHome(page);
  await page.click('[data-mode="blueprint"]');
  check('il riepilogo prima dell\'azzeramento conta sessioni e ripasso', /sessioni nello storico/.test(await page.textContent('#reset-summary')));
  await page.click('#btn-reset-stats');
  await page.waitForSelector('#reset-summary');
  const left = await page.evaluate(function () {
    return ['ecba.history', 'ecba.stats', 'ecba.topicStats', 'ecba.missed'].filter(function (k) { return localStorage.getItem(k) !== null; });
  });
  check('dopo l\'azzeramento non resta nulla da azzerare', /Non c'è ancora nulla da azzerare/.test(await page.textContent('#reset-summary')) &&
    await page.isDisabled('#btn-reset-stats') && left.length === 0, left.join(','));

  // Tema
  const t0 = await page.getAttribute('html', 'data-theme');
  await page.click('#btn-theme');
  const t1 = await page.getAttribute('html', 'data-theme');
  await page.reload();
  await page.waitForSelector('.mode-card');
  check('il tema cambia e resta dopo la ricarica', t0 !== t1 && (await page.getAttribute('html', 'data-theme')) === t1, t0 + ' → ' + t1);

  await context.close();
}

async function scenarioTimer() {
  console.log('\n=== Tempo dell\'esame ===');
  const { context, page } = await newPage();
  await startExam(page);
  for (let i = 0; i < 3; i++) {
    await page.locator('#q-options .option').nth(await positionFor(page, true)).click();
    await page.click('#btn-next');
  }
  await page.evaluate(function () {
    const st = JSON.parse(localStorage.getItem('ecba.session'));
    st.deadline = Date.now() + 2000;
    localStorage.setItem('ecba.session', JSON.stringify(st));
  });
  await page.reload();
  await page.click('#btn-resume');
  await page.waitForSelector('#score-value', { timeout: 10000 });
  check('allo scadere del tempo l\'esame si consegna da solo', (await scoreText(page)) === '3/50', await scoreText(page));

  await goHome(page);
  await startExam(page);
  await page.evaluate(function () {
    const st = JSON.parse(localStorage.getItem('ecba.session'));
    st.deadline = Date.now() - 1000;
    localStorage.setItem('ecba.session', JSON.stringify(st));
  });
  await page.reload();
  check('una simulazione scaduta mentre l\'app era chiusa risulta scaduta', /tempo scaduto/.test(await page.textContent('#resume-detail')));
  await page.click('#btn-resume');
  await page.waitForSelector('#score-value');
  check('… e riprendendola viene consegnata', (await scoreText(page)) === '0/50');
  await context.close();
}

// ------------------------------------------------------- mappa concettuale

async function openMap(page) {
  await page.click('[data-mode="map"]');
  await page.waitForFunction(function () {
    const host = document.querySelector('#map-host');
    return !!(host && host.shadowRoot && host.shadowRoot.querySelectorAll('.cmap .page').length === 2);
  });
  await page.evaluate(function () { return document.fonts.ready; });
}

/** Stato della vista: ingrandimento, scorrimento, lingua e testo del titolo della prima pagina. */
function mapState(page) {
  return page.evaluate(function () {
    const vp = document.querySelector('#map-viewport');
    const root = document.querySelector('#map-host').shadowRoot;
    const m = /scale\(([\d.]+)\)/.exec(document.querySelector('#map-host').style.transform);
    return {
      scale: m ? Number(m[1]) : NaN,
      left: vp.scrollLeft, top: vp.scrollTop,
      vpWidth: vp.clientWidth,
      canvasWidth: document.querySelector('#map-canvas').getBoundingClientRect().width,
      lang: root.querySelector('.cmap').getAttribute('lang'),
      title: root.querySelector('.page h1').textContent,
      pressedLang: document.querySelector('[data-lang][aria-pressed="true"]').getAttribute('data-lang'),
      pressedPage: document.querySelector('[data-page][aria-pressed="true"]').getAttribute('data-page'),
      pdf: document.querySelector('#map-pdf').getAttribute('href')
    };
  });
}

/**
 * Confronta l'altezza di ogni riquadro con quella misurata da build.js.
 * Se il testo andasse a capo in punti diversi, qualche altezza cambierebbe.
 */
function mapDrift(page) {
  return page.evaluate(function () {
    const root = document.querySelector('#map-host').shadowRoot;
    const f = root.querySelector('.page').getBoundingClientRect().height / 1122;
    const out = [];
    let n = 0;
    root.querySelectorAll('[data-h]').forEach(function (el) {
      n += 1;
      const h = el.getBoundingClientRect().height / f;
      if (Math.abs(h - Number(el.getAttribute('data-h'))) > 0.5) out.push(el.className + ' ' + h.toFixed(1) + ' invece di ' + el.getAttribute('data-h'));
    });
    return { n: n, out: out };
  });
}

/** Punto della mappa (in px non ingranditi) sotto il punto (x, y) del riquadro. */
function mapPointAt(page, x, y) {
  return page.evaluate(function (at) {
    const vp = document.querySelector('#map-viewport');
    const canvas = document.querySelector('#map-canvas');
    const s = Number(/scale\(([\d.]+)\)/.exec(document.querySelector('#map-host').style.transform)[1]);
    return { x: (vp.scrollLeft + at[0] - canvas.offsetLeft) / s, y: (vp.scrollTop + at[1] - canvas.offsetTop) / s };
  }, [x, y]);
}

async function scenarioConceptMap() {
  console.log('\n=== Mappa concettuale ===');
  const { context, page } = await newPage();
  check('la home propone la mappa concettuale', await page.isVisible('[data-mode="map"]'));
  await openMap(page);
  check('la mappa si apre con il suo titolo e le due pagine',
    (await page.textContent('#topbar-title')) === 'Mappa concettuale' && await page.isVisible('#map-viewport'));
  const faces = await page.evaluate(function () {
    return Array.from(document.fonts).filter(function (f) { return f.family.replace(/["']/g, '') === 'ECBA Map Inter'; })
      .map(function (f) { return f.status; });
  });
  check('i quattro font della mappa sono caricati', faces.length === 4 && faces.every(function (x) { return x === 'loaded'; }), faces.join(','));
  let st = await mapState(page);
  check('si apre in italiano, in larghezza, sulla prima pagina',
    st.lang === 'it' && st.pressedLang === 'it' && /Concetti, mindset, competenze e tecniche/.test(st.title) &&
    Math.abs(st.canvasWidth - st.vpWidth) <= 1 && st.left === 0 && st.top === 0 && st.pressedPage === '0',
    JSON.stringify(st));
  let drift = await mapDrift(page);
  check('il testo va a capo come nella mappa generata (italiano)', drift.n >= 60 && drift.out.length === 0, drift.n + ' riquadri; ' + drift.out.slice(0, 3).join(' | '));
  const pdfOk = await page.evaluate(function () {
    return Promise.all(['docs/concept-map/ECBA%20-%20Mappa%20concettuale.pdf', 'docs/concept-map/ECBA%20-%20Concept%20Map.pdf'].map(function (u) {
      return fetch(u).then(function (r) { return r.ok && r.headers.get('content-type') === 'application/pdf'; });
    }));
  });
  check('il link al PDF punta al file della lingua scelta, e i due PDF esistono',
    st.pdf === 'docs/concept-map/ECBA%20-%20Mappa%20concettuale.pdf' && pdfOk.every(Boolean), st.pdf);

  // Zoom con i pulsanti e con la tastiera
  const fit = st.scale;
  await page.click('#map-zoom-in');
  st = await mapState(page);
  check('+ ingrandisce di 1,4 volte', Math.abs(st.scale / fit - 1.4) < 0.01, (st.scale / fit).toFixed(3));
  await page.keyboard.press('+');
  st = await mapState(page);
  check('anche il tasto + ingrandisce', Math.abs(st.scale / fit - 1.96) < 0.02, (st.scale / fit).toFixed(3));
  await page.click('#map-zoom-out');
  await page.click('#map-zoom-out');
  check('− riduce fino al punto di partenza', Math.abs((await mapState(page)).scale - fit) < 0.001);
  for (let i = 0; i < 8 && !(await page.isDisabled('#map-zoom-in')); i++) await page.click('#map-zoom-in');
  st = await mapState(page);
  check('l\'ingrandimento si ferma a 2 e il + si disattiva', st.scale === 2 && await page.isDisabled('#map-zoom-in'), st.scale);
  await page.click('#map-zoom-fit');
  check('Adatta torna alla larghezza dello schermo', Math.abs((await mapState(page)).scale - fit) < 0.001);

  // Lingua: la vista resta dov'era, la scelta si ricorda
  await page.click('#map-zoom-in');
  await page.evaluate(function () { const vp = document.querySelector('#map-viewport'); vp.scrollLeft = 300; vp.scrollTop = 500; });
  const before = await mapState(page);
  await page.click('[data-lang="en"]');
  await page.waitForFunction(function () { return document.querySelector('#map-host').shadowRoot.querySelector('.cmap').getAttribute('lang') === 'en'; });
  await page.evaluate(function () { return document.fonts.ready; });
  st = await mapState(page);
  check('EN mostra la mappa inglese nello stesso punto e con lo stesso ingrandimento',
    st.lang === 'en' && st.pressedLang === 'en' && /Concepts, mindset, competencies and techniques/.test(st.title) &&
    st.scale === before.scale && st.left === before.left && st.top === before.top && st.pdf === 'docs/concept-map/ECBA%20-%20Concept%20Map.pdf',
    JSON.stringify(st));
  drift = await mapDrift(page);
  check('il testo va a capo come nella mappa generata (inglese)', drift.n >= 60 && drift.out.length === 0, drift.n + ' riquadri; ' + drift.out.slice(0, 3).join(' | '));
  await page.click('[data-page="1"]');
  await page.waitForFunction(function () { return document.querySelector('[data-page="1"]').getAttribute('aria-pressed') === 'true'; });
  await page.waitForTimeout(800);
  const pageTop = await page.evaluate(function () {
    const page2 = document.querySelector('#map-host').shadowRoot.querySelectorAll('.page')[1];
    return page2.getBoundingClientRect().top - document.querySelector('#map-viewport').getBoundingClientRect().top;
  });
  check('il pulsante della pagina 2 porta all\'inizio del secondo foglio', pageTop >= 0 && pageTop <= 20, pageTop);
  await page.click('#btn-back');
  check('indietro torna alla home e la vista a tutto schermo si chiude',
    await page.isVisible('.mode-card') && (await page.getAttribute('#view', 'class')) === '');
  await page.reload();
  await page.waitForSelector('.mode-card');
  await openMap(page);
  st = await mapState(page);
  check('la lingua scelta resta dopo la ricarica', st.lang === 'en' && st.pressedLang === 'en' &&
    (await page.evaluate(function () { return localStorage.getItem('ecba.mapLang'); })) === '"en"');
  await page.click('[data-lang="it"]');
  await context.close();
}

/** Testo di un elemento, senza spazi ai bordi. */
async function text(page, selector) { return ((await page.textContent(selector)) || '').trim(); }

async function scenarioSummaries() {
  console.log('\n=== Riassunti e punti deboli ===');
  const { context, page } = await newPage();
  check('la home propone i punti deboli e i riassunti',
    await page.isVisible('[data-mode="weak"]') && await page.isVisible('[data-mode="summaries"]'));

  await page.click('[data-mode="weak"]');
  await page.waitForSelector('#sum-review');
  const themes = await page.$$eval('#sum-review h3', function (hs) {
    return hs.filter(function (h) { return /^\d · /.test(h.textContent); }).length;
  });
  check('Punti deboli apre il ripasso in italiano, con i sei temi',
    (await text(page, '#topbar-title')) === 'Punti deboli' && (await text(page, '#sum-review h2')) === 'Punti deboli' &&
    (await page.getAttribute('[data-lang="it"]', 'aria-pressed')) === 'true' && themes === 6, themes + ' temi');
  await page.click('#sum-review .sum-see a[data-goto="4"]');
  await page.waitForSelector('#sum-4');
  check('«Approfondisci» porta al capitolo indicato, in cima alla pagina',
    (await text(page, '#sum-4 h2')) === 'Dominio 4 — Change' && (await text(page, '#topbar-title')) === 'Riassunti' &&
    (await page.evaluate(function () { return window.scrollY; })) === 0);

  await page.click('#sum-index');
  const entries = await page.$$eval('.sum-entry', function (bs) { return bs.map(function (b) { return b.getAttribute('data-goto'); }).join(' '); });
  check('l\'indice elenca punti deboli, introduzione, nove domini e due appendici',
    entries === 'review intro 1 2 3 4 5 6 7 8 9 A B' && await page.isHidden('#sum-index'), entries);

  await page.click('.sum-entry[data-goto="1"]');
  await page.waitForSelector('#sum-1');
  const ch1 = await page.evaluate(function () {
    const q = function (s) { return document.querySelectorAll(s).length; };
    const t = function (s) { const el = document.querySelector(s); return el ? el.textContent : ''; };
    return {
      title: t('#sum-1 h2'), meta: t('#sum-1 .sum-meta'), tables: q('#sum-1 .sum-table'),
      keys: q('#sum-1 .sum-box.key'), traps: q('#sum-1 .sum-box.trap'), prev: t('.sum-prev'), next: t('.sum-next')
    };
  });
  check('il dominio 1 ha peso, tabelle, riquadri e i pulsanti verso i capitoli vicini',
    ch1.title === 'Dominio 1 — Understanding Business Analysis' && ch1.meta === '20% dell\'esame · 10 domande su 50' &&
    ch1.tables >= 3 && ch1.keys >= 1 && ch1.traps >= 1 &&
    ch1.prev === '← Come è fatto l\'esame' && ch1.next === '2 · Mindset for Effective Business Analysis →', JSON.stringify(ch1));
  await page.click('.sum-next');
  await page.waitForSelector('#sum-2');
  check('il pulsante in fondo apre il capitolo successivo', /^Dominio 2 — /.test(await text(page, '#sum-2 h2')));

  await page.click('[data-lang="en"]');
  await page.waitForFunction(function () { const h = document.querySelector('#sum-2 h2'); return !!h && h.textContent.indexOf('Domain 2 — ') === 0; });
  check('EN mostra lo stesso capitolo in inglese, e la scelta si ricorda',
    (await page.getAttribute('[data-lang="en"]', 'aria-pressed')) === 'true' &&
    (await page.evaluate(function () { return localStorage.getItem('ecba.summaryLang'); })) === '"en"');
  const docx = await page.getAttribute('#sum-docx', 'href');
  const docxOk = await page.evaluate(function () {
    return Promise.all(['docs/summaries/ECBA%20-%20Riassunti%20di%20studio.docx', 'docs/summaries/ECBA%20-%20Study%20Summaries.docx'].map(function (u) {
      return fetch(u).then(function (r) { return r.ok; });
    }));
  });
  check('il link Word punta al documento della lingua scelta, e i due documenti esistono',
    docx === 'docs/summaries/ECBA%20-%20Study%20Summaries.docx' && docxOk.every(Boolean), docx);

  await page.click('#btn-back');
  check('indietro torna alla home', await page.isVisible('[data-mode="weak"]'));
  await page.click('[data-mode="weak"]');
  await page.waitForSelector('#sum-review');
  check('i punti deboli si riaprono nella lingua scelta', (await text(page, '#sum-review h2')) === 'Weak spots');
  await page.click('[data-lang="it"]');
  await context.close();
}

async function scenarioOffline() {
  console.log('\n=== Uso offline ===');
  const { context, page } = await newPage();
  await page.evaluate(function () { return navigator.serviceWorker.ready.then(function () { return true; }); });
  await page.reload();
  await page.waitForFunction(function () { return !!navigator.serviceWorker.controller; });
  await context.setOffline(true);
  await page.reload();
  await page.waitForSelector('.mode-card');
  const n = await page.evaluate(function () {
    return [window.ECBA_QUESTIONS.length, window.ECBA_EXAM_QUESTIONS.length, window.ECBA_TECHNIQUE_QUESTIONS.length, window.ECBA_COMPETENCY_QUESTIONS.length];
  });
  check('senza rete l\'app si apre con tutte le domande, simulazione compresa', n[0] === 278 && n[1] >= 100 && n[2] === 100 && n[3] === 100, n.join(' · '));
  await startExam(page);
  check('… e la simulazione parte', (await page.textContent('#q-counter')).trim() === 'Domanda 1 di 50');
  await goHome(page);
  await openMap(page);
  const offlineFaces = await page.evaluate(function () {
    return Array.from(document.fonts).filter(function (f) { return f.family.replace(/["']/g, '') === 'ECBA Map Inter' && f.status === 'loaded'; }).length;
  });
  check('… e la mappa concettuale si apre, con i suoi font', offlineFaces === 4 && (await mapDrift(page)).out.length === 0, offlineFaces);
  await goHome(page);
  await page.click('[data-mode="weak"]');
  await page.waitForSelector('#sum-review');
  await page.click('#sum-review .sum-see a[data-goto="A"]');
  await page.waitForSelector('#sum-A');
  check('… e si aprono i punti deboli e i riassunti', (await text(page, '#sum-A h2')).indexOf('Appendice A') === 0);
  await context.close();
}

async function scenarioPhone() {
  console.log('\n=== Telefono ===');
  const { context, page } = await newPage(devices['iPhone 13']);
  const overflow = async function () {
    return page.evaluate(function () { return document.documentElement.scrollWidth - window.innerWidth; });
  };
  check('la home non scorre in orizzontale', (await overflow()) <= 0, await overflow());
  await startExam(page);
  check('la domanda non scorre in orizzontale', (await overflow()) <= 0, await overflow());
  await page.click('#btn-grid');
  check('la panoramica non scorre in orizzontale', (await overflow()) <= 0, await overflow());

  await goHome(page);
  await page.click('[data-mode="summaries"]');
  await page.click('.sum-entry[data-goto="intro"]');
  await page.waitForSelector('#sum-intro');
  const tablesFit = async function () {
    return page.evaluate(function () {
      return Array.prototype.filter.call(document.querySelectorAll('.sum-table'), function (t) { return t.scrollWidth > t.clientWidth; }).length;
    });
  };
  check('la tabella dei domini entra nello schermo', (await tablesFit()) === 0 && (await overflow()) <= 0, await tablesFit());
  await page.click('#sum-index');
  await page.click('.sum-entry[data-goto="1"]');
  await page.waitForSelector('#sum-1');
  const rowDisplay = await page.evaluate(function () { return getComputedStyle(document.querySelector('#sum-1 .sum-table.stack tr')).display; });
  check('le tabelle con celle lunghe diventano schede e la pagina non scorre in orizzontale',
    rowDisplay === 'block' && (await tablesFit()) === 0 && (await overflow()) <= 0, rowDisplay);
  const stuck = await page.evaluate(function () {
    window.scrollTo(0, 1500);
    return Math.round(document.querySelector('#sum-toolbar').getBoundingClientRect().top) ===
      Math.round(document.querySelector('#topbar').getBoundingClientRect().bottom);
  });
  check('leggendo, lingua e indice restano sotto la barra', stuck);

  await goHome(page);
  await openMap(page);
  const placed = await page.evaluate(function () {
    return Math.round(document.querySelector('.map-view').getBoundingClientRect().top) ===
      Math.round(document.querySelector('#topbar').getBoundingClientRect().bottom);
  });
  check('la mappa occupa lo schermo sotto la barra e la pagina non scorre in orizzontale', placed && (await overflow()) <= 0, await overflow());
  check('il suggerimento parla di pizzico', /Pizzica/.test(await page.textContent('#map-hint')), await page.textContent('#map-hint'));
  // Pizzico con due dita: le dita si allontanano da 80 a 240 px.
  const box = await page.locator('#map-viewport').boundingBox();
  const cx = Math.round(box.x + box.width / 2);
  const cy = Math.round(box.y + box.height / 2);
  const fit = (await mapState(page)).scale;
  const under = await mapPointAt(page, cx - box.x, cy - box.y);
  const cdp = await context.newCDPSession(page);
  const fingers = function (d) { return [{ x: cx - d, y: cy, id: 1 }, { x: cx + d, y: cy, id: 2 }]; };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: fingers(40) });
  for (let d = 56; d <= 120; d += 16) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: fingers(d) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const pinched = await mapState(page);
  const after = await mapPointAt(page, cx - box.x, cy - box.y);
  check('il pizzico ingrandisce in proporzione alle dita', Math.abs(pinched.scale / fit - 3) < 0.05, (pinched.scale / fit).toFixed(3));
  check('… e il punto fra le dita resta fra le dita', Math.abs(after.x - under.x) < 3 && Math.abs(after.y - under.y) < 3,
    JSON.stringify(under) + ' → ' + JSON.stringify(after));
  await page.touchscreen.tap(cx, cy);
  await page.touchscreen.tap(cx, cy);
  const tapped = await mapState(page);
  check('il doppio tocco porta a grandezza naturale', tapped.scale === 1, tapped.scale);
  await page.touchscreen.tap(cx, cy);
  await page.touchscreen.tap(cx, cy);
  check('… e un altro doppio tocco torna in larghezza', Math.abs((await mapState(page)).scale - fit) < 0.001, (await mapState(page)).scale);
  await context.close();
}

(async function () {
  const server = await serve();
  base = 'http://127.0.0.1:' + server.address().port + '/';
  try {
    browser = await chromium.launch();
  } catch (e) {
    // Ambiente con il Chromium preinstallato in una cartella diversa da quella attesa da Playwright.
    browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  }
  try {
    await scenarioExams();
    await scenarioKeyboardAndResume();
    await scenarioReviewResetTopics();
    await scenarioTimer();
    await scenarioConceptMap();
    await scenarioSummaries();
    await scenarioOffline();
    await scenarioPhone();
  } catch (e) {
    failures.push('eccezione: ' + (e && e.stack || e));
    console.log('  ERRORE eccezione: ' + (e && e.stack || e));
  }
  check('nessun errore JavaScript nella pagina', jsErrors.length === 0, jsErrors.slice(0, 5).join(' | '));
  await browser.close();
  server.close();

  console.log('\n' + '-'.repeat(60));
  if (failures.length) {
    console.log(failures.length + ' problemi su ' + checks + ' controlli:');
    failures.forEach(function (f) { console.log('  - ' + f); });
    process.exit(1);
  }
  console.log('Tutti i ' + checks + ' controlli superati.');
})();
