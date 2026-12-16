/**
 * Versione per l'app dei riassunti di studio: una pagina HTML per lingua in
 * data/summaries, con gli stessi testi dei documenti Word (content-*.js e
 * l'introduzione di ui-strings.js). In testa c'è il capitolo "Punti deboli"
 * (review.js e review-en.js), che esiste solo nell'app.
 *
 *     node docs/summaries/src/build-app.js
 *
 * Scrive entrambe le lingue. Il validatore rigenera le pagine in memoria e le
 * confronta con quelle in data/summaries: se un riassunto cambia e questo
 * script non viene rilanciato, il controllo fallisce.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const LANGS = ['it', 'en'];
const OUT_DIR = path.join(__dirname, '..', '..', '..', 'data', 'summaries');

// Sopra questa lunghezza una tabella, sul telefono, diventa una pila di schede:
// le celle lunghe in colonne strette si leggerebbero a fatica.
const STACK_ABOVE = 40;

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** I capitoli di una lingua, nell'ordine in cui l'app li mostra. */
function chapters(lang) {
  const suffix = lang === 'en' ? '-en' : '';
  const ui = require('./ui-strings.js')[lang];
  const review = require('./review' + suffix + '.js');
  const sections = [1, 2, 3, 4].reduce(function (acc, n) {
    return acc.concat(require('./content-' + n + suffix + '.js'));
  }, []);

  const list = [
    { id: 'review', kind: 'review', label: review.title, title: review.title, meta: review.meta, blocks: review.blocks },
    { id: 'intro', kind: 'intro', label: ui.intro.title, title: ui.intro.title, meta: ui.format, source: ui.sources, blocks: ui.intro.blocks }
  ];
  sections.forEach(function (sec) {
    const appendix = typeof sec.id === 'string';
    list.push({
      id: String(sec.id),
      kind: appendix ? 'appendix' : 'domain',
      label: sec.id + ' · ' + sec.title,
      title: (appendix ? ui.appendix : ui.domain) + ' ' + sec.id + ' — ' + sec.title,
      meta: appendix ? sec.questions : sec.weight + ui.ofTheExam + sec.questions,
      source: sec.source,
      blocks: sec.blocks
    });
  });
  return { ui: ui, review: review, list: list };
}

function table(b) {
  const total = b.widths.reduce(function (a, w) { return a + w; }, 0);
  const head = b.head && b.head.some(Boolean) ? b.head : null;
  const cells = b.rows.reduce(function (acc, r) { return acc.concat(r); }, []).concat(head || []);
  const stack = b.rows[0].length > 1 && cells.some(function (c) { return String(c).length > STACK_ABOVE; });

  let html = '<div class="sum-table' + (stack ? ' stack' : '') + '"><table>';
  html += '<colgroup>' + b.widths.map(function (w) {
    return '<col style="width:' + (100 * w / total).toFixed(1) + '%">';
  }).join('') + '</colgroup>';
  if (head) {
    html += '<thead><tr>' + head.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead>';
  }
  html += '<tbody>' + b.rows.map(function (r) {
    return '<tr>' + r.map(function (c, i) {
      // La prima colonna fa da etichetta della riga, come nei documenti Word.
      if (i === 0 && r.length > 1) return '<th scope="row">' + esc(c) + '</th>';
      const label = stack && head && head[i] ? ' data-label="' + esc(head[i]) + '"' : '';
      return '<td' + label + '>' + esc(c) + '</td>';
    }).join('') + '</tr>';
  }).join('') + '</tbody></table></div>';
  return html;
}

function block(b, ctx) {
  switch (b.t) {
    case 'p': return '<p>' + esc(b.v) + '</p>';
    case 'h3': return '<h3>' + esc(b.v) + '</h3>';
    case 'ref': return '<p class="sum-ref"><strong>' + esc(ctx.ui.refLabel) + '</strong> ' + esc(b.v) + '</p>';
    case 'ul': return '<ul>' + b.v.map(function (li) { return '<li>' + esc(li) + '</li>'; }).join('') + '</ul>';
    case 'table': return table(b);
    case 'key':
    case 'trap':
      return '<aside class="sum-box ' + b.t + '"><p class="sum-box-label">' +
        esc(b.t === 'trap' ? ctx.ui.trapLabel : ctx.ui.keyLabel) + '</p><p>' + esc(b.v) + '</p></aside>';
    case 'see':
      return '<p class="sum-see"><span>' + esc(ctx.review.seeLabel) + '</span> ' + b.v.map(function (id) {
        const target = ctx.list.filter(function (c) { return c.id === String(id); })[0];
        if (!target) throw new Error('Punti deboli: il capitolo ' + id + ' non esiste');
        return '<a href="#sum-' + esc(target.id) + '" data-goto="' + esc(target.id) + '">' + esc(target.label) + '</a>';
      }).join(' ') + '</p>';
    default:
      throw new Error('tipo di blocco sconosciuto: ' + b.t);
  }
}

/** La pagina di una lingua, come stringa. */
function render(lang) {
  const ctx = chapters(lang);
  const out = ['<!-- Generato da docs/summaries/src/build-app.js: non modificare a mano. -->',
    '<article class="sum-doc" lang="' + lang + '">'];
  ctx.list.forEach(function (ch) {
    out.push('<section class="sum-chapter sum-' + ch.kind + '" id="sum-' + esc(ch.id) + '" data-chapter="' + esc(ch.id) +
      '" data-label="' + esc(ch.label) + '"' + (ch.meta ? ' data-meta="' + esc(ch.meta) + '"' : '') + '>');
    out.push('<header class="sum-head"><h2>' + esc(ch.title) + '</h2>' +
      (ch.meta ? '<p class="sum-meta">' + esc(ch.meta) + '</p>' : '') +
      (ch.source ? '<p class="sum-source">' + esc(ch.source) + '</p>' : '') + '</header>');
    ch.blocks.forEach(function (b) { out.push(block(b, ctx)); });
    out.push('</section>');
  });
  out.push('</article>');
  return out.join('\n') + '\n';
}

module.exports = { LANGS: LANGS, OUT_DIR: OUT_DIR, render: render, chapters: chapters };

if (require.main === module) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  LANGS.forEach(function (lang) {
    const file = path.join(OUT_DIR, lang + '.html');
    const html = render(lang);
    fs.writeFileSync(file, html);
    console.log('scritto:', path.relative(process.cwd(), file), '-', Buffer.byteLength(html), 'byte');
  });
}
