'use strict';
/**
 * Genera la mappa concettuale ECBA, in italiano e in inglese: i PDF in
 * docs/concept-map/ e la versione per l'app in data/concept-map/.
 *
 *   node docs/concept-map/src/build.js              # le due lingue
 *   node docs/concept-map/src/build.js it           # una sola lingua
 *   node docs/concept-map/src/build.js --png DIR    # anche un PNG per pagina, per controllo
 *
 * Ogni pagina è un foglio A3 orizzontale (1587 × 1122 px CSS) con i riquadri
 * posizionati a mano; le frecce vengono tracciate nel browser dopo
 * l'impaginazione, a partire dai bordi reali dei riquadri. Prima della stampa un
 * controllo cerca riquadri sovrapposti, etichette che coprono testo o altre
 * frecce, frecce che passano sotto un riquadro e contenuti che escono dal foglio:
 * se trova un errore la generazione si ferma e non scrive nulla.
 *
 * Per l'app la pagina già impaginata viene salvata così com'è, con le posizioni
 * congelate: l'app la mostra senza ricalcolare nulla. Perché il testo vada a
 * capo negli stessi punti su ogni dispositivo servono due accorgimenti:
 * - PDF e app usano gli stessi file di Inter (data/concept-map/fonts, ricavati
 *   con subset-fonts.py), non il font installato sul sistema;
 * - le pagine si impaginano con zoom 1,25. Sotto i 10 px Chromium su Linux
 *   restringe le larghezze dei caratteri di qualche decimo di punto percentuale,
 *   mentre Safari e Chrome sui telefoni usano quelle esatte; con lo zoom anche
 *   il testo più piccolo (8,2 px) supera i 10 px e le misure coincidono. Il PDF
 *   si stampa in scala 0,8, quindi resta identico.
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const content = require('./content');

const OUT = path.resolve(__dirname, '..');
const ROOT = path.resolve(__dirname, '../../..');
const APP_DIR = path.join(ROOT, 'data/concept-map');
const FONT_DIR = path.join(APP_DIR, 'fonts');
const FILES = { it: 'ECBA - Mappa concettuale.pdf', en: 'ECBA - Concept Map.pdf' };
const W = 1587;
const H = 1122;
const Z = 1.25;
const FONT_FAMILY = 'ECBA Map Inter';
const FONT_WEIGHTS = [400, 600, 700, 800];

/** Le regole @font-face; `url` dà l'indirizzo del file di ciascun peso. */
function fontFaces(url) {
  return FONT_WEIGHTS.map(function (w) {
    return "@font-face { font-family: '" + FONT_FAMILY + "'; font-style: normal; font-weight: " + w +
      "; font-display: block; src: url(" + url(w) + ") format('woff2'); }";
  }).join('\n');
}
const fontFile = function (w) { return path.join(FONT_DIR, 'inter-' + w + '.woff2'); };

const esc = function (s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
};
const FRONT = ['①', '②', '③', '④', '⑤', '⑥'];

// ---------------------------------------------------------------------------
// Mattoni HTML
// ---------------------------------------------------------------------------

function badge(dom, act) {
  return '<span class="bd ' + (dom <= 3 ? 'c' + dom : 'cx') + '">D' + dom + (act ? ' · ' + act : '') + '</span>';
}

/**
 * `below: 'a b:12'` mette il riquadro 12 px sotto il fondo più basso fra #a e #b;
 * `at: ['id', dx, dy]` lo posiziona rispetto all'angolo in alto a sinistra di #id.
 * Così le colonne si adattano alle altezze, che cambiano da una lingua all'altra.
 */
function place(o) {
  return (o.below ? ' data-below="' + o.below + '"' : '') + (o.at ? ' data-at="' + o.at.join(',') + '"' : '');
}

function box(o) {
  const style = 'left:' + (o.x || 0) + 'px;top:' + (o.y || 0) + 'px;width:' + o.w + 'px' + (o.h ? ';height:' + o.h + 'px' : '');
  return '<div class="' + (o.frame ? 'frame' : 'box') + ' ' + (o.k || '') + '" id="' + o.id + '"' + place(o) + ' style="' + style + '">' +
    (o.title ? '<div class="bh"><span class="bt">' + o.title + '</span>' + (o.badge || '') + '</div>' : '') +
    (o.sub ? '<div class="bs">' + o.sub + '</div>' : '') +
    (o.body || '') + '</div>';
}

function node(o) {
  return '<div class="node" id="' + o.id + '"' + place(o) + ' style="width:' + o.w + 'px">' +
    '<div class="nh"><b>' + esc(o.name) + '</b>' + o.badge + '</div><div class="nd">' + esc(o.def) + '</div></div>';
}

const chips = function (list, cls) {
  return '<div class="chips">' + list.map(function (x) { return '<span class="chip ' + (cls || '') + '">' + x + '</span>'; }).join('') + '</div>';
};

function header(L, n, title, sub) {
  return '<div class="hdr"><div class="kicker">' + esc(L.docTitle) + ' · ' + L.page + ' ' + n + '/2</div>' +
    '<h1>' + esc(title) + '</h1><div class="sub">' + esc(sub) + '</div></div>';
}

// ---------------------------------------------------------------------------
// Pagina 1: concetti, mindset, competenze e tecniche
// ---------------------------------------------------------------------------

function page1(d, L) {
  const e = L.e;
  const out = [];
  const edges = [];
  const add = function (o) { out.push(box(o)); };

  // Colonne: A 22–532, B 568–1032, C 1068–1565
  const A = 22, AW = 510, B = 568, BW = 464, C = 1068, CW = 497;

  out.push(header(L, 1, L.p1Title, L.p1Sub));
  out.push('<div class="legend">' +
    '<span><svg width="34" height="10"><line x1="1" y1="5" x2="27" y2="5" class="lg"/><path d="M27,1 L33,5 L27,9 z" class="lgh"/></svg>' + esc(L.legendEdge) + '</span>' +
    '<span>' + badge(2, '2.3') + ' ' + esc(L.legendBadge) + '</span>' +
    '<span><b class="star">★</b> ' + esc(L.legendStar) + '</span>' +
    '<span><b class="dia">◆</b> ' + esc(L.legendDiamond) + '</span>' +
    '<span><b class="fr">①–⑥</b> ' + esc(L.frontsLegend) + '</span></div>');

  // ---- Colonna A: business analysis, BACCM, requisiti e design -------------
  add({ id: 'ba', k: 'k-d1 ba', x: A, y: 78, w: AW, title: esc(L.ba), badge: badge(1, '1.1'),
    body: '<p class="lead">' + esc(d.baDef) + '</p><p class="note">' + esc(L.baNotes.join(' · ')) + '</p>' });

  add({ id: 'values', k: 'k-d2', x: A + 98, below: 'ba:12', w: AW - 98, title: esc(L.sharedValues), badge: badge(2, '2.2'),
    sub: esc(d.valuesLead), body: chips(d.sharedValues.map(esc), 'c-d2') });

  add({ id: 'baccm', frame: true, x: A, below: 'values:22', w: AW, h: 392,
    title: 'BACCM · Business Analysis Core Concept Model', badge: badge(1, '1.2'),
    sub: esc(L.baccmSub) + ' · ' + esc(d.baccmIsModel) });
  const concept = function (name) { return d.baccm.find(function (c) { return c.name === name; }); };
  const dom = function (name) { return d.domains.find(function (x) { return x.name === name; }); };
  // Nodi posizionati rispetto alla cornice: [dx, dy] dall'angolo in alto a sinistra.
  const cnode = function (id, name, dx, dy, w) {
    const dm = dom(name);
    out.push(node({ id: id, name: name, def: concept(name).def, at: ['baccm', dx, dy], w: w,
      badge: '<span class="bd cx">D' + dm.id + ' · ' + dm.weight + '</span>' }));
  };
  cnode('n-context', 'Context', 12, 50, 170);
  cnode('n-value', 'Value', 328, 50, 170);
  cnode('n-stakeholder', 'Stakeholder', 156, 176, 152);
  cnode('n-solution', 'Solution', 346, 182, 152);
  cnode('n-change', 'Change', 12, 296, 152);
  cnode('n-need', 'Need', 314, 296, 152);

  edges.push({ a: ['n-value', 'l', 24], b: ['n-context', 'r', 24], label: e.withinContext, cls: 'e-x' });
  edges.push({ a: ['n-context', 'b', 0.4], b: ['n-change', 't', 0.45], arrow: 'both', label: e.context, lw: 150, cls: 'e-x' });
  edges.push({ a: ['n-value', 'b', 0.2], b: ['n-stakeholder', 't', 0.85], label: e.toStakeholder, cls: 'e-x' });
  edges.push({ a: ['n-solution', 't', 0.55], b: ['n-value', 'b', 0.62], label: e.delivers, cls: 'e-x' });
  edges.push({ a: ['n-need', 'l', 15], b: ['n-change', 'r', 15], label: e.causes, lw: 150, pos: 'above', cls: 'e-x' });
  edges.push({ a: ['n-change', 'r', 36], b: ['n-need', 'l', 36], label: e.canCause, lw: 150, pos: 'below', cls: 'e-x' });
  edges.push({ a: ['n-solution', 'b', 0.35], b: ['n-need', 't', 0.6], label: e.satisfies, cls: 'e-x' });
  edges.push({ a: ['n-stakeholder', 'b', 0.12], b: ['n-change', 't', 0.85], cls: 'e-rel' });
  edges.push({ a: ['n-stakeholder', 'b', 0.88], b: ['n-need', 't', 0.2], cls: 'e-rel' });
  edges.push({ a: ['n-stakeholder', 'r', 0.5], b: ['n-solution', 'l', 0.5], cls: 'e-rel' });

  edges.push({ a: ['ba', 'b', 0.08], b: ['baccm', 't', 0.08], label: e.relies, cls: 'e-d1' });
  edges.push({ a: ['values', 'b', 0.5], b: ['baccm', 't', 0.6], label: e.drive, pos: 'right', cls: 'e-d2' });

  const rd = function (col) {
    return d.reqDesign.slice(0, 2).map(function (r) {
      return '<div class="kv"><span class="k">' + esc(r.aspect) + '</span> ' + esc(r[col]) + '</div>';
    }).join('');
  };
  const reqTitle = esc(d.reqHead.req) + (d.reqHeadEn.req !== d.reqHead.req ? ' · ' + esc(d.reqHeadEn.req) : '');
  add({ id: 'r-req', k: 'k-d3', x: A, below: 'baccm:88', w: 214, title: reqTitle, badge: badge(3, '3.4'),
    body: rd('req') + '<p class="note">' + esc(d.notSeventh) + '</p>' });
  add({ id: 'r-design', k: 'k-d3', x: A + AW - 214, below: 'baccm:88', w: 214, title: esc(d.reqHead.design), badge: badge(3, '3.4'),
    body: rd('design') + '<p class="note">' + esc(d.reqNote) + '</p>' });
  edges.push({ a: ['r-req', 'r', 0.35], b: ['r-design', 'l', 0.35], arrow: 'both', label: e.cyclical, lw: 74, cls: 'e-d3' });
  edges.push({ a: ['r-req', 't', 0.55], b: ['n-need', 'b', 0.3], via: [{ y: 'mid' }, { x: 'b' }], label: e.represents, at: 0.55, cls: 'e-d3' });
  edges.push({ a: ['r-design', 't', 0.82], b: ['n-solution', 'b', 0.88], label: e.represents, at: 0.2, pos: 'left', cls: 'e-d3' });

  add({ id: 'r-classes', k: 'k-d3', x: A, below: 'r-req r-design:12', w: AW, title: esc(d.classesTitle), badge: badge(3, '3.4'),
    body: '<div class="rows">' + d.classes.map(function (c) {
      return '<div class="r"><b>' + esc(c.name) + '</b><span>' + esc(c.def) + '</span></div>';
    }).join('') + '</div><p class="note">' + esc(d.whyWhatHow) + '</p><p class="note"><b>' + esc(d.traceTitle) + '.</b> ' + esc(d.trace) + '</p>' });

  // ---- Colonna B: funzioni critiche, mindset, approcci, dominio 3 ----------
  const agility = d.functions[8];
  if (agility.name !== 'Agility') throw new Error('mappa: la nona funzione critica non è più Agility');
  add({ id: 'funcs', k: 'k-d1', x: B, y: 78, w: BW, title: esc(L.funcs), badge: badge(1, '1.3'),
    body: '<div class="grid3">' + d.functions.map(function (f, i) {
      return '<div class="cell" id="' + (i === 8 ? 'f-agility' : 'f-' + i) + '"><b>' + esc(f.name) + '</b><span>' + esc(f.how) + '</span></div>';
    }).join('') + '</div>' });
  edges.push({ a: ['ba', 'r', 30], b: ['funcs', 'l', 30], label: e.serves, pos: 'above', cls: 'e-d1' });

  add({ id: 'principles', k: 'k-d2', x: B, below: 'funcs:30', w: 222, title: esc(L.principles), badge: badge(2, '2.3'), sub: 'Business Analysis Principles',
    body: '<ol class="ol">' + d.principles.map(function (p) { return '<li>' + esc(p.name) + '</li>'; }).join('') + '</ol>' +
      '<p class="note">' + d.principlesRef.split(' · ').map(function (r) { return '<span class="nw">' + esc(r) + '</span>'; }).join(' · ') + '</p>' });
  add({ id: 'approaches', k: 'k-d3', x: B + BW - 228, below: 'funcs:30', w: 228, title: esc(L.approaches), badge: badge(3, '3.2'),
    body: '<div class="rows">' + d.approaches.map(function (a) {
      return '<div class="r col"><b>' + esc(a.name) + (a.en !== a.name ? ' · ' + esc(a.en) : '') + '</b><span>' + esc(a.when) + '</span></div>';
    }).join('') + '</div>' });
  edges.push({ a: ['f-agility', 'b', 0.5], b: ['approaches', 't', 0.62], label: e.supports, pos: 'left', cls: 'e-d1' });

  add({ id: 'mindset', k: 'k-hub', x: B + 70, below: 'principles approaches:40', w: BW - 140, title: esc(L.mindset), badge: badge(2, '2.1'),
    body: '<p class="lead">' + esc(d.mindsetDef) + '</p><p class="note">' + esc(L.mindsetSub) + ':</p><ol class="fronts">' +
      d.fronts.map(function (f, i) { return '<li><b>' + FRONT[i] + '</b> ' + esc(f) + '</li>'; }).join('') + '</ol>' });

  add({ id: 'valuekinds', k: 'k-d1', x: B, below: 'mindset:34', w: BW, title: esc(L.valueKinds), badge: badge(1, '1.4'),
    body: '<div class="rows">' + d.valueKinds.map(function (v) {
      return '<div class="r"><b>' + esc(v.name) + '</b><span>' + esc(v.meaning) + '</span></div>';
    }).join('') + '</div><p class="note">' + esc(d.valueNote) + '</p>' });

  add({ id: 'org', k: 'k-d3', x: B, below: 'valuekinds:12', w: 222, title: esc(L.org), badge: badge(3, '3.3'),
    body: chips(d.org.map(function (o) { return esc(o.name); }), 'c-d3') });
  add({ id: 'delivery', k: 'k-d3', x: B + BW - 236, below: 'valuekinds:12', w: 236, title: esc(d.deliveryTitle), badge: badge(3),
    body: chips(d.delivery.map(function (x) { return esc(x.name); }), 'c-d3') + '<p class="note">' + esc(d.deliveryNote) + '</p>' });

  // ---- Colonna C: competenze e tecniche --------------------------------------
  add({ id: 'fcomp', k: 'k-d2', x: C, y: 78, w: CW, title: esc(L.fcomp), badge: badge(2, '2.4'),
    body: '<div class="rows">' + d.fcomp.map(function (f) {
      return '<div class="r"><b><i class="star">★</i> ' + esc(f.name) + '</b><span>' + esc(f.def) + '</span><em>' + esc(f.ref) + '</em></div>';
    }).join('') + '</div>' });

  const star = {};
  d.fcomp.forEach(function (f) { star[f.ref] = true; });
  const compGroup = function (g) {
    return '<div class="grp"><div class="gh">' + esc(g.ref + ' ' + g.name) + '</div>' + g.items.map(function (c) {
      return '<div class="it"><em>' + c.ref + '</em>' + esc(c.name) + (star[c.ref] ? ' <i class="star">★</i>' : '') + '</div>';
    }).join('') + '</div>';
  };
  add({ id: 'comp29', k: 'k-comp', x: C, below: 'fcomp:30', w: CW, title: esc(L.comp29),
    body: '<div class="two"><div>' + d.compGroups.slice(0, 3).map(compGroup).join('') + '</div><div>' +
      d.compGroups.slice(3).map(compGroup).join('') + '</div></div>' });
  edges.push({ a: ['fcomp', 'b', 0.5], b: ['comp29', 't', 0.5], label: e.among29, pos: 'right', cls: 'e-d2' });

  add({ id: 'ftech', k: 'k-d3', x: C, below: 'comp29:20', w: CW, title: esc(L.ftech), badge: badge(3, '3.2'),
    body: '<div class="chips">' + d.ftech.map(function (t) {
      const guide = L.otherGuides[t];
      const shared = t.split('/').every(function (n) {
        return Object.keys(d.sharedTech).some(function (ref) {
          return d.techGroups.some(function (g) { return g.items.some(function (i) { return i.ref === ref && i.name === n; }); });
        });
      });
      return '<span class="chip c-d3">' + (shared ? '<i class="dia">◆</i> ' : '') + esc(t) + (guide ? ' <em>→ ' + esc(guide) + '</em>' : '') + '</span>';
    }).join('') + '</div>' });

  const techGroup = function (g) {
    return '<div class="grp"><div class="gh">' + esc(g.title) + '</div>' + g.items.map(function (t) {
      return '<div class="it"><em>' + t.ref + '</em>' + esc(t.name) + (d.sharedTech[t.ref] ? ' <i class="dia">◆</i>' : '') + '</div>';
    }).join('') + '</div>';
  };
  add({ id: 'tech20', k: 'k-tech', x: C, below: 'ftech:30', w: CW, title: esc(L.tech20),
    body: '<div class="two"><div>' + d.techGroups.slice(0, 2).map(techGroup).join('') + '</div><div>' +
      d.techGroups.slice(2).map(techGroup).join('') + '<p class="note">' + esc(d.techNote) + ' ' + esc(L.techGrouping) + '.</p></div></div>' });
  edges.push({ a: ['ftech', 'b', 0.5], b: ['tech20', 't', 0.5], label: e.common, pos: 'right', cls: 'e-d3' });
  add({ id: 'who', k: 'k-d3', x: C, below: 'tech20:12', w: CW, title: esc(L.who), badge: badge(3, '3.1'),
    body: '<p class="note">' + esc(L.whoLead) + '</p>' + chips(d.who.map(esc), 'c-d3') + '<p class="note">' + esc(d.whoModel) + '</p>' });
  add({ id: 'numbers', k: 'k-num', x: B, below: 'org delivery who:12', w: C + CW - B,
    body: '<div class="chips"><b class="inl">' + esc(d.numbersTitle) + '</b>' + d.numbers.map(function (n) { return '<span class="chip">' + esc(n) + '</span>'; }).join('') + '</div>' });

  // ---- I sei fronti del mindset ----------------------------------------------
  edges.push({ a: ['mindset', 'b', 0.5], b: ['valuekinds', 't', 0.5], label: FRONT[0], cls: 'e-front', fr: true });
  edges.push({ a: ['mindset', 'l', 0.3], b: ['n-value', 'r', 0.5], via: [{ x: 550 }, { y: 'b' }], label: FRONT[1], at: 0.06, cls: 'e-front', fr: true });
  edges.push({ a: ['mindset', 't', 0.15], b: ['principles', 'b', 0.7], label: FRONT[2], cls: 'e-front', fr: true });
  edges.push({ a: ['mindset', 't', 0.85], b: ['approaches', 'b', 0.5], label: FRONT[3], cls: 'e-front', fr: true });
  edges.push({ a: ['mindset', 'r', 24], b: ['fcomp', 'l', 0.5], via: [{ x: 1044 }, { y: 'b' }], label: FRONT[4], at: 0.04, cls: 'e-front', fr: true });
  edges.push({ a: ['mindset', 'r', 0.55], b: ['ftech', 'l', 0.5], via: [{ x: 1056 }, { y: 'b' }], label: FRONT[5], at: 0.3, cls: 'e-front', fr: true });

  out.push('<div class="foot"><span>' + esc(L.footer) + '</span><span>' + esc(L.docTitle) + ' · ' + L.page + ' 1/2</span></div>');
  return { html: out.join('\n'), edges: edges };
}

// ---------------------------------------------------------------------------
// Pagina 2: domini, activity statement, knowledge area e task
// ---------------------------------------------------------------------------

function page2(d, L) {
  const P = L.p2;
  const taskKa = {};
  d.kas.forEach(function (ka) { ka.tasks.forEach(function (t) { taskKa[t[0]] = ka.ch; }); });

  const refChip = function (ref) {
    let m = ref.match(/^BABOK ([3-8]\.\d)$/);
    if (m) return '<span class="rc k' + taskKa[m[1]] + '">' + m[1] + '</span>';
    m = ref.match(/^BA Standard (\d)$/);
    if (m) return '<span class="rc ks">Std ' + m[1] + '</span>';
    m = ref.match(/^BABOK (\d)$/);
    if (m) return '<span class="rc kb">BABOK ' + m[1] + '</span>';
    if (/^Agile Extension/.test(ref)) return '<span class="rc ka">Agile 2.6–2.7</span>';
    throw new Error('mappa: rimando di studio non previsto: ' + ref);
  };

  // Per ogni task, le activity statement che lo citano.
  const citedBy = {};
  const other = {};
  d.domains.forEach(function (dm) {
    dm.activities.forEach(function (a) {
      a.study.forEach(function (ref) {
        const m = ref.match(/^BABOK ([3-8]\.\d)$/);
        if (m) (citedBy[m[1]] = citedBy[m[1]] || []).push(a.id);
        else (other[ref] = other[ref] || []).push(a.id);
      });
    });
  });
  const asChip = function (id) { return '<span class="as">' + id + '</span>'; };

  const cards = d.domains.map(function (dm) {
    const top = dm.id <= 3 ? '<div class="ddef muted">' + esc(P.seePage1) + '</div>'
      : '<div class="ddef"><b>' + esc(dm.name) + ':</b> ' + esc(dm.def) + '</div>';
    return '<div class="dcard ' + (dm.id <= 3 ? 'c' + dm.id : 'cx') + '">' +
      '<div class="dh"><span class="dn">' + dm.id + '</span><b>' + esc(dm.name) + '</b><span class="dm">' + esc(dm.weight) + ' · ' + esc(dm.questions) + '</span></div>' +
      '<div class="dsrc">' + esc(dm.source) + '</div>' + top +
      dm.activities.map(function (a) {
        return '<div class="act"><span class="aid">' + a.id + '</span><span class="att">' + esc(a.title) + '</span><span class="refs">' + a.study.map(refChip).join('') + '</span></div>';
      }).join('') + '</div>';
  }).join('');

  const lists = {
    '3.2': '<div class="lst"><div class="lh">' + esc(P.roles) + '</div><div class="ln">' + esc(d.rolesNote) + '</div>' + chips(d.roles.map(esc)) + '</div>',
    'end4': '<div class="lst wide"><div class="lh">' + esc(P.elicitation) + '</div>' + d.elicitation.map(function (x) {
      return '<div class="lr"><b>' + esc(x.name) + '</b> ' + esc(x.techniques) + '</div>';
    }).join('') + '</div>',
    '5.3': '<div class="lst"><div class="lh">' + esc(P.priority) + '</div>' + chips(d.priority.map(esc)) + '</div>',
    '6.2': '<div class="lst"><div class="lh">' + esc(P.goal) + '</div><div class="lr"><b>Goal</b> ' + esc(d.goalObjective.goal) +
      '</div><div class="lr"><b>Objective</b> ' + esc(d.goalObjective.objective) + '</div></div>',
    '7.2': '<div class="lst"><div class="lh">' + esc(P.quality) + '</div>' + chips(d.quality.map(esc)) + '</div>',
    'end7': '<div class="lst wide"><div class="lh">' + esc(P.checks) + '</div>' + d.checks.map(function (c) {
      return '<div class="lr"><b>' + esc(c.task) + '</b> ' + esc(c.question) + '</div>';
    }).join('') + '</div>',
    '8.1': '<div class="lst"><div class="lh">' + esc(P.measures) + '</div>' + d.measures.map(function (m) {
      return '<div class="lr"><b>' + esc(m.name) + '</b> ' + esc(m.what) + '</div>';
    }).join('') + '</div>',
    'end8': '<div class="lst wide"><div class="lh">' + esc(P.indicators) + '</div>' + chips(d.indicators.map(esc)) + '</div>'
  };
  const limit = {};
  d.limits.forEach(function (l) { limit[l.task] = l.what; });

  const cols = d.kas.map(function (ka) {
    return '<div class="kacol k' + ka.ch + '"><div class="kah"><span>' + ka.ch + '</span>' + esc(ka.name) + '</div>' +
      ka.tasks.map(function (t) {
        const by = citedBy[t[0]] || [];
        return '<div class="task"><div class="tl"><span class="tid">' + t[0] + '</span><span class="tn">' + esc(t[1]) + '</span></div>' +
          (limit[t[0]] ? '<div class="tg">' + esc(limit[t[0]]) + '</div>' : '') +
          (by.length ? '<div class="tby">← ' + by.map(asChip).join('') + '</div>' : '') + '</div>' + (lists[t[0]] || '');
      }).join('') + (lists['end' + ka.ch] || '') + '</div>';
  }).join('');

  const otherRefs = [
    ['BA Standard 2', 'Std 2', P.standard + ' 2'], ['BA Standard 3', 'Std 3', P.standard + ' 3'], ['BA Standard 4', 'Std 4', P.standard + ' 4'],
    ['BABOK 1', 'BABOK 1', P.babok1], ['BABOK 2', 'BABOK 2', P.babok2], ['Agile Extension 2.6-2.7', 'Agile 2.6–2.7', P.agile]
  ].map(function (o) {
    return '<span class="oref">' + refChip(o[0]) + ' ' + esc(o[2]) + ' ← ' + (other[o[0]] || []).map(asChip).join('') + '</span>';
  }).join('');

  const legend = '<div class="legend l2">' + d.kas.map(function (ka) {
    return '<span><span class="rc k' + ka.ch + '">' + ka.ch + '.x</span> ' + esc(ka.name) + '</span>';
  }).join('') + '<span>' + asChip('5.3') + ' activity statement</span></div>';

  const html = header(L, 2, L.p2Title, L.p2Sub) + legend +
    '<div class="p2body"><div class="dgrid">' + cards + '</div>' +
    '<div class="kaband"><div class="kat"><b>' + esc(P.kaBand) + '</b> · ' + esc(P.kaBandSub) + '</div><div class="kacols">' + cols + '</div></div>' +
    '<div class="orefs"><b>' + esc(P.other) + '</b>' + otherRefs + '</div></div>' +
    '<div class="foot"><span>' + esc(L.footer) + '</span><span>' + esc(L.docTitle) + ' · ' + L.page + ' 2/2</span></div>';
  return { html: html, edges: [] };
}

// ---------------------------------------------------------------------------
// Stile
// ---------------------------------------------------------------------------

/**
 * Stile della mappa. Ogni regola vale dentro .cmap (vedi scopeCss): nel PDF
 * .cmap avvolge le due pagine, nell'app le avvolge dentro uno shadow root.
 * Proprietà ereditate come font e colore sono fissate qui, così la mappa non
 * prende nulla dalla pagina che la ospita.
 */
const CSS_ROOT = `
.cmap {
  --ink: #0f172a; --text: #1e293b; --muted: #5b6577; --rule: #dfe4ec;
  --d1: #2563eb; --d2: #0f8a7e; --d3: #c2410c; --dx: #1e3a8a; --comp: #7c3aed; --tech: #047857;
  --k3: #4f46e5; --k4: #0e7490; --k5: #a16207; --k6: #be123c; --k7: #7e22ce; --k8: #15803d;
  font-family: '${FONT_FAMILY}', sans-serif; font-size: 9.4px; line-height: 1.3; font-weight: 400; font-style: normal;
  font-feature-settings: 'cv11' 1; font-synthesis: none; color: var(--text); text-align: left; letter-spacing: normal;
  -webkit-text-size-adjust: none; text-size-adjust: none; -webkit-print-color-adjust: exact; print-color-adjust: exact;
}
.cmap, .cmap * { box-sizing: border-box; margin: 0; padding: 0; }
`;

/** Solo per il PDF: formato del foglio e salto pagina. */
const CSS_PRINT = `
@page { size: 420mm 297mm; margin: 0; }
html, body { margin: 0; padding: 0; background: #fff; }
.cmap .page { break-after: page; }
.cmap .page:last-child { break-after: auto; }
`;

const CSS = `
.page { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; background: #fff; zoom: ${Z}; }
svg.edges { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; z-index: 2; overflow: visible; }
.hdr { position: absolute; left: 22px; top: 14px; width: 1000px; }
.kicker { font-size: 9.5px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
h1 { font-size: 21px; font-weight: 800; color: var(--ink); letter-spacing: -.01em; line-height: 1.2; margin-top: 1px; }
.hdr .sub { font-size: 10px; color: var(--muted); margin-top: 1px; }
.legend { position: absolute; right: 22px; top: 14px; width: 497px; display: flex; flex-wrap: wrap; gap: 3px 14px; font-size: 9px; color: var(--muted); align-items: center; }
.legend > span { display: inline-flex; align-items: center; gap: 4px; }
.legend .lg { stroke: #475569; stroke-width: 1.4; } .legend .lgh { fill: #475569; }
.foot { position: absolute; left: 22px; right: 22px; bottom: 9px; display: flex; justify-content: space-between; font-size: 8.4px; color: var(--muted); }

.frame { position: absolute; z-index: 1; border: 1.5px solid #c7d2fe; background: #f4f6ff; border-radius: 14px; padding: 7px 12px; }
.frame .bt { color: var(--dx); }
.box { position: absolute; z-index: 3; background: #fff; border: 1px solid var(--rule); border-top: 3px solid var(--acc); border-radius: 8px; padding: 5px 9px 6px; }
.k-d1 { --acc: var(--d1); } .k-d2 { --acc: var(--d2); } .k-d3 { --acc: var(--d3); }
.k-comp { --acc: var(--comp); } .k-tech { --acc: var(--tech); } .k-num { --acc: #475569; padding-top: 5px; }
.nw { white-space: nowrap; }
b.inl { font-size: 11px; color: #334155; margin-right: 4px; line-height: 16px; }
.k-hub { --acc: var(--d2); border: 2px solid var(--d2); background: #f0fbf9; border-radius: 14px; padding: 7px 12px 8px; }
.bh { display: flex; align-items: center; gap: 6px; margin-bottom: 2px; }
.bt { font-weight: 750; font-size: 11.4px; color: var(--acc); letter-spacing: -.005em; }
.k-hub .bt { font-size: 14px; }
.bd { margin-left: auto; flex: none; font-size: 8.2px; font-weight: 650; color: #fff; border-radius: 8px; padding: 1px 6px; white-space: nowrap; }
.bd.c1 { background: var(--d1); } .bd.c2 { background: var(--d2); } .bd.c3 { background: var(--d3); } .bd.cx { background: var(--dx); }
.legend .bd { margin-left: 0; }
.bs { font-size: 8.8px; color: var(--muted); margin-bottom: 4px; }
p.lead { font-size: 10.2px; color: var(--ink); }
p.note { font-size: 8.6px; color: var(--muted); margin-top: 3px; }

.node { position: absolute; z-index: 3; background: #fff; border: 1.5px solid var(--dx); border-radius: 10px; padding: 4px 8px 5px; }
.nh { display: flex; align-items: center; gap: 6px; }
.nh b { font-size: 12px; color: var(--dx); }
.nd { font-size: 8.9px; color: var(--text); margin-top: 1px; }

.chips { display: flex; flex-wrap: wrap; gap: 3px 4px; }
.chip { border: 1px solid var(--rule); border-radius: 9px; padding: 0 6px; font-size: 9px; line-height: 15px; background: #f7f9fc; white-space: nowrap; }
.chip.c-d2 { border-color: #b9e3dd; background: #eefaf8; }
.chip.c-d3 { border-color: #f3cdb8; background: #fff6f0; }
.chip em { font-style: normal; color: var(--muted); }

.grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px 9px; }
.cell { border-left: 2px solid var(--d1); padding: 0 0 0 6px; }
.cell b { display: block; font-size: 9.6px; color: var(--ink); }
.cell span { display: block; font-size: 8.5px; color: var(--muted); line-height: 1.25; }

.rows .r { display: flex; gap: 7px; padding: 2px 0; border-top: 1px dotted #e3e7ee; align-items: baseline; }
.rows .r:first-child { border-top: 0; }
.rows .r b { flex: none; width: 118px; color: var(--ink); }
.rows .r span { flex: 1; font-size: 8.7px; color: var(--text); }
.rows .r em { flex: none; font-style: normal; font-size: 8.4px; font-weight: 650; color: var(--comp); }
.rows .r.col { display: block; } .rows .r.col b { display: block; width: auto; } .rows .r.col span { display: block; color: var(--muted); }
.ba p.note { margin-top: 2px; }
.kv { font-size: 9px; padding: 1px 0; } .kv .k { font-weight: 650; color: var(--muted); }
.ol { padding-left: 15px; } .ol li { padding: 1px 0; font-weight: 600; color: var(--ink); font-size: 9.4px; }
.fronts { list-style: none; margin-top: 2px; } .fronts li { padding: .5px 0; font-size: 9.3px; } .fronts b { color: var(--d2); font-size: 10.5px; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; }
.grp { margin-top: 3px; }
.gh { font-weight: 700; font-size: 9.4px; color: var(--acc); border-bottom: 1px solid var(--rule); padding-bottom: 1px; margin-bottom: 1px; }
.it { font-size: 9.1px; padding: .6px 0 .6px 30px; text-indent: -30px; }
.it em { display: inline-block; width: 30px; text-indent: 0; font-style: normal; font-size: 8.3px; color: var(--muted); }
i.star, b.star { font-style: normal; color: #d97706; }
i.dia, b.dia { font-style: normal; color: var(--d3); }
b.fr { color: var(--d2); }

.elabel { position: absolute; z-index: 4; background: #fff; color: #334155; font-size: 8.7px; line-height: 1.2; padding: 1px 3px; border-radius: 3px; text-align: center; }
.elabel.fr { font-size: 11px; font-weight: 700; color: var(--d2); padding: 0 2px; line-height: 1.1; border-radius: 8px; }
path.e { fill: none; stroke: #475569; stroke-width: 1.3; }
path.e-x { stroke: var(--dx); }
path.e-rel { stroke: var(--dx); stroke-dasharray: 3 2.5; }
path.e-d1 { stroke: var(--d1); } path.e-d2 { stroke: var(--d2); } path.e-d3 { stroke: var(--d3); }
path.e-front { stroke: var(--d2); stroke-width: 1.6; }
path.ah { fill: #475569; stroke: none; }
path.ah-x, path.ah-rel { fill: var(--dx); } path.ah-d1 { fill: var(--d1); }
path.ah-d2, path.ah-front { fill: var(--d2); } path.ah-d3 { fill: var(--d3); }

.l2 { width: 560px; }
.l2 .rc { margin: 0; }
.p2body { position: absolute; left: 22px; right: 22px; top: 76px; bottom: 26px; display: flex; flex-direction: column; gap: 9px; }
.dgrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px 12px; }
.dcard { border: 1px solid var(--rule); border-top: 3px solid var(--acc); border-radius: 8px; padding: 5px 9px 6px; background: #fff; }
.dcard.c1 { --acc: var(--d1); } .dcard.c2 { --acc: var(--d2); } .dcard.c3 { --acc: var(--d3); } .dcard.cx { --acc: var(--dx); }
.dh { display: flex; align-items: center; gap: 7px; }
.dn { flex: none; width: 19px; height: 19px; border-radius: 50%; background: var(--acc); color: #fff; font-weight: 800; font-size: 11px; display: inline-flex; align-items: center; justify-content: center; }
.dh b { font-size: 11.6px; color: var(--acc); }
.dm { margin-left: auto; font-size: 8.8px; color: var(--muted); white-space: nowrap; }
.dsrc { font-size: 8.4px; color: var(--muted); margin: 1px 0 2px 26px; }
.ddef { font-size: 8.8px; color: var(--text); margin: 0 0 3px 26px; } .ddef b { color: var(--dx); }
.ddef.muted { color: var(--muted); font-style: normal; }
.act { display: flex; flex-wrap: wrap; align-items: baseline; gap: 1px 6px; padding: 2px 0; border-top: 1px dotted #e3e7ee; }
.aid { flex: none; width: 20px; font-weight: 750; color: var(--acc); font-size: 9.4px; }
.att { flex: 1 1 260px; font-size: 10px; color: var(--ink); }
.refs { margin-left: auto; display: inline-flex; flex-wrap: wrap; gap: 2px; justify-content: flex-end; }
.rc { display: inline-block; font-size: 8.2px; font-weight: 650; line-height: 13px; padding: 0 4px; border-radius: 3px; color: #fff; white-space: nowrap; }
.rc.k3 { background: var(--k3); } .rc.k4 { background: var(--k4); } .rc.k5 { background: var(--k5); }
.rc.k6 { background: var(--k6); } .rc.k7 { background: var(--k7); } .rc.k8 { background: var(--k8); }
.rc.ks { background: #fff; color: var(--d1); box-shadow: inset 0 0 0 1px var(--d1); }
.rc.kb { background: #fff; color: #475569; box-shadow: inset 0 0 0 1px #94a3b8; }
.rc.ka { background: #fff; color: var(--d2); box-shadow: inset 0 0 0 1px var(--d2); }
.as { display: inline-block; font-size: 8.2px; font-weight: 700; line-height: 13px; padding: 0 5px; border-radius: 7px; background: var(--dx); color: #fff; margin-left: 2px; }
.legend .as { margin-left: 0; }
.kaband { flex: 1; display: flex; flex-direction: column; min-height: 0; }
.kat { font-size: 10px; color: var(--muted); margin-bottom: 5px; } .kat b { color: var(--ink); font-size: 11.5px; }
.kacols { flex: 1; display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; min-height: 0; }
.kacol { border: 1px solid var(--rule); border-radius: 8px; overflow: hidden; background: #fff; }
.kah { color: #fff; background: var(--kc); font-weight: 700; font-size: 10.6px; padding: 4px 8px; display: flex; gap: 6px; align-items: baseline; line-height: 1.2; }
.kah span { font-size: 12px; font-weight: 800; }
.kacol.k3 { --kc: var(--k3); } .kacol.k4 { --kc: var(--k4); } .kacol.k5 { --kc: var(--k5); }
.kacol.k6 { --kc: var(--k6); } .kacol.k7 { --kc: var(--k7); } .kacol.k8 { --kc: var(--k8); }
.task { padding: 3px 8px; border-top: 1px dotted #e3e7ee; }
.task:first-of-type { border-top: 0; }
.tl { display: flex; gap: 5px; align-items: baseline; }
.tid { flex: none; font-weight: 800; color: var(--kc); font-size: 10.2px; width: 21px; }
.tn { font-size: 10.2px; color: var(--ink); font-weight: 600; }
.tg { font-size: 8.9px; color: var(--muted); margin: 1px 0 0 26px; }
.tby { font-size: 8.4px; color: var(--muted); margin: 2px 0 0 23px; }
.lst.wide { margin: 8px 8px 6px 8px; }
.lst { margin: 1px 8px 4px 31px; padding: 4px 6px 5px; border-left: 2px solid var(--kc); background: #f7f9fc; border-radius: 0 6px 6px 0; }
.lh { font-weight: 700; font-size: 9.6px; color: var(--kc); margin-bottom: 2px; }
.ln { font-size: 8.3px; color: var(--muted); margin-bottom: 2px; }
.lr { font-size: 9.2px; padding: .5px 0; } .lr b { color: var(--ink); }
.lst .chip { font-size: 9.2px; line-height: 15px; padding: 0 5px; background: #fff; }
.orefs { font-size: 8.6px; color: var(--muted); display: flex; flex-wrap: wrap; gap: 3px 14px; align-items: center; }
.orefs > b { color: var(--ink); }
.oref { display: inline-flex; align-items: center; gap: 3px; }
`;

/** Prefissa ogni selettore con .cmap: lo stile non tocca nulla fuori dalla mappa. */
function scopeCss(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\})(\s*)([^{}]+?)\s*\{/g, function (m, close, ws, sel) {
    return close + ws + sel.split(',').map(function (x) { return '.cmap ' + x.trim(); }).join(', ') + ' {';
  });
}
const MAP_CSS = CSS_ROOT + scopeCss(CSS);

// ---------------------------------------------------------------------------
// Frecce e controllo dell'impaginazione (eseguiti nel browser)
// ---------------------------------------------------------------------------

function inPage(args) {
  const EDGES = args.edges;
  const Z = args.zoom;
  const W = args.w;
  const H = args.h;
  const issues = [];
  const r2 = function (v) { return Math.round(v * 100) / 100; };
  const pages = Array.from(document.querySelectorAll('.page'));
  pages.forEach(function (pg) {
    // Le pagine sono impaginate con zoom: getBoundingClientRect dà misure
    // ingrandite, mentre stili e SVG lavorano in px della pagina.
    const P = pg.getBoundingClientRect();
    const rect = function (el) {
      const r = el.getBoundingClientRect();
      return { x: (r.left - P.left) / Z, y: (r.top - P.top) / Z, w: r.width / Z, h: r.height / Z };
    };
    const byId = function (id) {
      const el = document.getElementById(id);
      if (!el) throw new Error('manca #' + id);
      return el;
    };
    const anchor = function (spec) {
      const r = rect(byId(spec[0]));
      const side = spec[1];
      const f = spec[2];
      if (side === 't' || side === 'b') return [f <= 1 ? r.x + r.w * f : r.x + f, side === 't' ? r.y : r.y + r.h];
      return [side === 'l' ? r.x : r.x + r.w, f <= 1 ? r.y + r.h * f : r.y + f];
    };
    // Posizionamento relativo, nell'ordine del documento.
    pg.querySelectorAll('[data-below], [data-at]').forEach(function (el) {
      if (el.dataset.at) {
        const at = el.dataset.at.split(',');
        const r = rect(byId(at[0]));
        el.style.left = r2(r.x + Number(at[1])) + 'px';
        el.style.top = r2(r.y + Number(at[2])) + 'px';
      }
      if (el.dataset.below) {
        const spec = el.dataset.below.split(':');
        const bottom = Math.max.apply(null, spec[0].split(' ').map(function (id) { const r = rect(byId(id)); return r.y + r.h; }));
        el.style.top = r2(bottom + Number(spec[1])) + 'px';
      }
    });
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'edges');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    pg.appendChild(svg);
    // Punte disegnate come triangoli e non come marker: i marker si richiamano
    // per id, e dentro uno shadow root non tutti i browser li risolvono.
    const head = function (tip, from, cls) {
      const dx = tip[0] - from[0];
      const dy = tip[1] - from[1];
      const d = Math.hypot(dx, dy) || 1;
      const ux = dx / d;
      const uy = dy / d;
      const bx = tip[0] - ux * 7.5;
      const by = tip[1] - uy * 7.5;
      const ah = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      ah.setAttribute('d', 'M' + r2(tip[0]) + ',' + r2(tip[1]) + ' L' + r2(bx - uy * 3.15) + ',' + r2(by + ux * 3.15) +
        ' L' + r2(bx + uy * 3.15) + ',' + r2(by - ux * 3.15) + ' z');
      ah.setAttribute('class', 'ah ah-' + cls.replace(/^e-?/, ''));
      svg.appendChild(ah);
    };

    const drawn = [];
    (EDGES[pg.id] || []).forEach(function (e, k) {
      const a = anchor(e.a);
      const b = anchor(e.b);
      const pts = [a];
      (e.via || []).forEach(function (v) {
        const prev = pts[pts.length - 1];
        const val = function (q, i) { return q === 'b' ? b[i] : q === 'mid' ? (a[i] + b[i]) / 2 : q; };
        if ('x' in v && 'y' in v) pts.push([val(v.x, 0), val(v.y, 1)]);
        else if ('x' in v) pts.push([val(v.x, 0), prev[1]]);
        else pts.push([prev[0], val(v.y, 1)]);
      });
      pts.push(b);
      // Spigoli arrotondati sulle spezzate.
      let dstr = 'M' + r2(pts[0][0]) + ',' + r2(pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i];
        if (i < pts.length - 1) {
          const q = pts[i - 1];
          const n = pts[i + 1];
          const d1 = Math.hypot(p[0] - q[0], p[1] - q[1]);
          const d2 = Math.hypot(n[0] - p[0], n[1] - p[1]);
          const r = Math.min(7, d1 / 2, d2 / 2);
          const s = [p[0] - (p[0] - q[0]) * r / d1, p[1] - (p[1] - q[1]) * r / d1];
          const t = [p[0] + (n[0] - p[0]) * r / d2, p[1] + (n[1] - p[1]) * r / d2];
          dstr += ' L' + r2(s[0]) + ',' + r2(s[1]) + ' Q' + r2(p[0]) + ',' + r2(p[1]) + ' ' + r2(t[0]) + ',' + r2(t[1]);
        } else dstr += ' L' + r2(p[0]) + ',' + r2(p[1]);
      }
      const cls = e.cls || 'e';
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', dstr);
      path.setAttribute('class', 'e ' + cls);
      svg.appendChild(path);
      if (e.arrow !== 'none') head(pts[pts.length - 1], pts[pts.length - 2], cls);
      if (e.arrow === 'both') head(pts[0], pts[1], cls);
      const len = path.getTotalLength();
      const samples = [];
      for (let s = 0; s <= len; s += 3) { const p = path.getPointAtLength(s); samples.push([p.x, p.y]); }
      const rec = { k: k, e: e, samples: samples, a: e.a[0], b: e.b[0], ap: a, bp: b };
      drawn.push(rec);
      if (e.label) {
        const p = path.getPointAtLength(len * (e.at == null ? 0.5 : e.at));
        const lab = document.createElement('div');
        lab.className = 'elabel' + (e.fr ? ' fr' : '');
        lab.textContent = e.label;
        if (e.lw) lab.style.maxWidth = e.lw + 'px';
        else lab.style.whiteSpace = 'nowrap';
        pg.appendChild(lab);
        const lr = rect(lab);
        let x = p.x - lr.w / 2;
        let y = p.y - lr.h / 2;
        if (e.pos === 'above') y = p.y - lr.h - 2;
        if (e.pos === 'below') y = p.y + 2;
        if (e.pos === 'left') x = p.x - lr.w - 4;
        if (e.pos === 'right') x = p.x + 4;
        if (e.off) { x += e.off[0]; y += e.off[1]; }
        lab.style.left = r2(x) + 'px';
        lab.style.top = r2(y) + 'px';
        rec.label = lab;
      }
    });

    // ---- controlli ----
    const solids = Array.from(pg.querySelectorAll('.box, .node, .dcard, .kacol')).map(function (el) { return { el: el, id: el.id || el.className, r: rect(el) }; });
    const frames = Array.from(pg.querySelectorAll('.frame')).map(function (el) { return { el: el, id: el.id, r: rect(el) }; });
    const labels = drawn.filter(function (x) { return x.label; }).map(function (x) { return { el: x.label, id: 'etichetta "' + x.e.label + '"', r: rect(x.label), k: x.k }; });
    const overlap = function (p, q, tol) {
      return p.x + tol < q.x + q.w && q.x + tol < p.x + p.w && p.y + tol < q.y + q.h && q.y + tol < p.y + p.h;
    };
    const inside = function (pt, r, m) { return pt[0] > r.x + m && pt[0] < r.x + r.w - m && pt[1] > r.y + m && pt[1] < r.y + r.h - m; };
    const say = function (msg) { issues.push(pg.id + ': ' + msg); };
    const all = solids.concat(frames, labels);
    all.forEach(function (s) {
      if (s.r.x < 12 || s.r.y < 8 || s.r.x + s.r.w > W - 12 || s.r.y + s.r.h > H - 22) say('fuori dal foglio: ' + s.id + ' ' + JSON.stringify(s.r));
    });
    for (let i = 0; i < solids.length; i++) {
      for (let j = i + 1; j < solids.length; j++) {
        if (solids[i].el.contains(solids[j].el) || solids[j].el.contains(solids[i].el)) continue;
        if (overlap(solids[i].r, solids[j].r, 0.5)) say('sovrapposti: ' + solids[i].id + ' e ' + solids[j].id);
      }
    }
    pg.querySelectorAll('.node').forEach(function (n) {
      const f = frames.find(function (x) { return overlap(rect(n), x.r, 0); });
      const r = rect(n);
      if (!f || r.x < f.r.x + 6 || r.y < f.r.y + 6 || r.x + r.w > f.r.x + f.r.w - 6 || r.y + r.h > f.r.y + f.r.h - 6) say('nodo fuori dalla cornice: ' + n.id);
    });
    labels.forEach(function (l, i) {
      solids.forEach(function (s) { if (overlap(l.r, s.r, 0.5)) say(l.id + ' copre ' + s.id); });
      frames.forEach(function (f) {
        const t = f.el.querySelector('.bh');
        const sb = f.el.querySelector('.bs');
        [t, sb].forEach(function (x) { if (x && overlap(l.r, rect(x), 0.5)) say(l.id + ' copre il titolo di ' + f.id); });
      });
      labels.forEach(function (m, j) { if (j > i && overlap(l.r, m.r, 0.5)) say(l.id + ' e ' + m.id + ' si sovrappongono'); });
    });
    drawn.forEach(function (x) {
      const ends = [x.a, x.b].map(byId);
      solids.forEach(function (s) {
        if (ends.some(function (el) { return el === s.el || s.el.contains(el) || el.contains(s.el); })) return;
        if (x.samples.some(function (pt) { return inside(pt, s.r, 2.5); })) say('la freccia ' + x.a + '→' + x.b + ' passa sotto ' + s.id);
      });
      // Le etichette non devono coprire altre frecce.
      labels.forEach(function (l) {
        if (l.k === x.k) return;
        if (x.samples.some(function (pt) { return inside(pt, l.r, 0.5); })) say(l.id + ' copre la freccia ' + x.a + '→' + x.b);
      });
      frames.forEach(function (f) {
        const t = f.el.querySelector('.bh');
        if (t && x.samples.some(function (pt) { return inside(pt, rect(t), 0); })) say('la freccia ' + x.a + '→' + x.b + ' attraversa il titolo di ' + f.id);
      });
    });
    // Contenuti tagliati: testo che esce dal proprio riquadro.
    pg.querySelectorAll('.box, .node, .kacol, .dcard, .p2body').forEach(function (el) {
      if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) say('contenuto tagliato in ' + (el.id || el.className));
    });
    // Altezze di riferimento: l'app le confronta con quelle che ottiene lei,
    // per accorgersi se il testo andasse a capo in punti diversi.
    pg.querySelectorAll('.box, .node, .frame, .dcard, .kacol, .elabel').forEach(function (el) {
      el.setAttribute('data-h', rect(el).h.toFixed(1));
    });
  });

  // Ogni carattere deve stare nel sottoinsieme del font: un carattere mancante
  // verrebbe preso da un altro font, con altre misure.
  const covered = new Set(args.charset);
  const missing = Array.from(new Set(Array.from(document.querySelector('.cmap').textContent))).filter(function (ch) {
    return !/\s/.test(ch) && !covered.has(ch.codePointAt(0));
  });
  if (missing.length) issues.push('caratteri assenti dal font (vedi subset-fonts.py): ' + missing.join(' '));
  return issues;
}

/** La mappa impaginata, pronta per l'app: senza id né attributi di lavoro. */
function exportMap() {
  const wrap = document.querySelector('.cmap').cloneNode(true);
  wrap.querySelectorAll('[id]').forEach(function (el) { el.removeAttribute('id'); });
  wrap.querySelectorAll('[data-below], [data-at]').forEach(function (el) {
    el.removeAttribute('data-below');
    el.removeAttribute('data-at');
  });
  return wrap.outerHTML;
}

// ---------------------------------------------------------------------------

function documentFor(lang) {
  const c = content(lang);
  const p1 = page1(c.d, c.L);
  const p2 = page2(c.d, c.L);
  const fonts = fontFaces(function (w) { return 'data:font/woff2;base64,' + fs.readFileSync(fontFile(w)).toString('base64'); });
  const html = '<!doctype html><html lang="' + lang + '"><head><meta charset="utf-8"><title>' + esc(c.L.docTitle) +
    '</title><style>' + fonts + CSS_PRINT + MAP_CSS + '</style></head><body><div class="cmap" lang="' + lang + '">' +
    '<section class="page" id="p1">' + p1.html + '</section>' +
    '<section class="page" id="p2">' + p2.html + '</section></div></body></html>';
  return { html: html, edges: { p1: p1.edges, p2: p2.edges } };
}

const GENERATED = 'Generato da docs/concept-map/src/build.js: non modificare a mano.';

async function main() {
  const args = process.argv.slice(2);
  const pngAt = args.indexOf('--png');
  const pngDir = pngAt >= 0 ? path.resolve(args[pngAt + 1]) : null;
  const force = args.includes('--force');
  const langs = args.filter(function (a, i) { return /^(it|en)$/.test(a) && i !== pngAt + 1; });
  const charset = JSON.parse(fs.readFileSync(path.join(FONT_DIR, 'charset.json'), 'utf8'));
  let browser;
  try {
    browser = await chromium.launch();
  } catch (err) {
    browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  }
  let failed = false;
  try {
    for (const lang of (langs.length ? langs : ['it', 'en'])) {
      const doc = documentFor(lang);
      const page = await browser.newPage({ viewport: { width: Math.ceil(W * Z), height: Math.ceil(H * Z) }, deviceScaleFactor: 1 });
      await page.setContent(doc.html, { waitUntil: 'load' });
      const faces = await page.evaluate(function (family) {
        const mine = Array.from(document.fonts).filter(function (f) { return f.family.replace(/["']/g, '') === family; });
        return Promise.all(mine.map(function (f) { return f.load(); })).then(function () {
          return mine.map(function (f) { return f.weight + ':' + f.status; });
        });
      }, FONT_FAMILY);
      if (faces.length !== FONT_WEIGHTS.length || faces.some(function (f) { return !/:loaded$/.test(f); })) {
        throw new Error('mappa: i font di data/concept-map/fonts non si caricano (' + faces.join(', ') + ')');
      }
      const issues = await page.evaluate(inPage, { edges: doc.edges, zoom: Z, w: W, h: H, charset: charset });
      if (issues.length) {
        console.log('[' + lang + '] ' + issues.length + ' problemi di impaginazione:');
        issues.forEach(function (x) { console.log('  - ' + x); });
        failed = true;
      } else console.log('[' + lang + '] impaginazione senza problemi');
      if (pngDir) {
        fs.mkdirSync(pngDir, { recursive: true });
        const secs = await page.$$('.page');
        for (let i = 0; i < secs.length; i++) await secs[i].screenshot({ path: path.join(pngDir, lang + '-p' + (i + 1) + '.png') });
      }
      if (!issues.length || force) {
        const file = path.join(OUT, FILES[lang]);
        await page.pdf({ path: file, width: '420mm', height: '297mm', printBackground: true, preferCSSPageSize: true, scale: 1 / Z });
        console.log('[' + lang + '] scritto ' + path.relative(process.cwd(), file) + ' - ' + fs.statSync(file).size + ' byte');
        const app = path.join(APP_DIR, lang + '.html');
        fs.writeFileSync(app, '<!-- ' + GENERATED + ' -->\n<style>' + MAP_CSS + '</style>\n' + (await page.evaluate(exportMap)) + '\n');
        console.log('[' + lang + '] scritto ' + path.relative(process.cwd(), app) + ' - ' + fs.statSync(app).size + ' byte');
      }
      await page.close();
    }
    fs.writeFileSync(path.join(APP_DIR, 'fonts.css'), '/* ' + GENERATED + ' */\n' +
      fontFaces(function (w) { return 'fonts/inter-' + w + '.woff2'; }) + '\n');
  } finally {
    await browser.close();
  }
  if (failed && !force) process.exit(1);
}

main().catch(function (err) { console.error(err); process.exit(1); });
