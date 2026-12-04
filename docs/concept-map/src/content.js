'use strict';
/**
 * Contenuti della mappa concettuale, in italiano e in inglese.
 *
 * Nomi, definizioni e descrizioni NON sono scritti qui: vengono letti dalle
 * tabelle dei riassunti di studio (docs/summaries/src/content-N.js e
 * content-N-en.js) e da data/blueprint.js. Se si corregge un riassunto, basta
 * rigenerare la mappa e le due versioni restano allineate ai documenti.
 * Ogni lettura controlla tipo e intestazione del blocco, così un riassunto
 * ristrutturato fa fallire la generazione invece di produrre una mappa sbagliata.
 *
 * In fondo al file stanno solo le etichette proprie della mappa (titoli,
 * legenda, nomi delle relazioni), una voce per lingua. I termini IIBA restano
 * in inglese in entrambe le versioni, come all'esame.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '../../..');
const SUMMARIES = path.join(ROOT, 'docs/summaries/src');

function loadSummaries(lang) {
  return [1, 2, 3, 4].flatMap(function (n) {
    return require(path.join(SUMMARIES, 'content-' + n + (lang === 'en' ? '-en' : '') + '.js'));
  });
}

function loadBlueprint() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data/blueprint.js'), 'utf8'), ctx);
  return ctx.window.ECBA_BLUEPRINT;
}

function fail(msg) { throw new Error('mappa concettuale: ' + msg); }

/** Accesso ai blocchi di un riassunto, con il controllo di tipo e intestazione. */
function reader(lang) {
  const secs = loadSummaries(lang);
  function sec(id) {
    const s = secs.find(function (x) { return String(x.id) === String(id); });
    if (!s) fail('manca la sezione ' + id + ' nel riassunto ' + lang);
    return s;
  }
  function block(id, i, type) {
    const b = sec(id).blocks[i];
    if (!b || b.t !== type) fail('riassunto ' + lang + ', sezione ' + id + ', blocco ' + i + ': atteso ' + type + ', trovato ' + (b && b.t));
    return b;
  }
  return {
    sec: sec,
    text: function (id, i, type) { return block(id, i, type || 'p').v; },
    /** `head` è una regex che deve riconoscere la prima intestazione non vuota. */
    table: function (id, i, head, rows) {
      const b = block(id, i, 'table');
      const first = (b.head || []).find(function (h) { return h; }) || '';
      if (!head.test(first)) fail('riassunto ' + lang + ', sezione ' + id + ', blocco ' + i + ': intestazione inattesa "' + first + '"');
      if (rows && b.rows.length !== rows) fail('riassunto ' + lang + ', sezione ' + id + ', blocco ' + i + ': attese ' + rows + ' righe, trovate ' + b.rows.length);
      return b.rows;
    }
  };
}

const afterColon = function (s) { return s.slice(s.lastIndexOf(': ') + 2).replace(/\.$/, ''); };
const firstSentence = function (s) { return s.slice(0, s.indexOf('. ') + 1); };
const sentences = function (s) { return s.match(/[^.]+(?:\.|$)/g).map(function (x) { return x.trim(); }); };
function count(list, n, what) {
  if (list.length !== n) fail(what + ': attesi ' + n + ' elementi, trovati ' + list.length + ' (' + list.join(' | ') + ')');
  return list;
}

/** Knowledge area e task del BABOK Guide v3: nomi ufficiali, uguali nelle due lingue. */
const KNOWLEDGE_AREAS = [
  { ch: 3, name: 'Business Analysis Planning and Monitoring', tasks: [
    ['3.1', 'Plan Business Analysis Approach'], ['3.2', 'Plan Stakeholder Engagement'],
    ['3.3', 'Plan Business Analysis Governance'], ['3.4', 'Plan Business Analysis Information Management'],
    ['3.5', 'Identify Business Analysis Performance Improvements']] },
  { ch: 4, name: 'Elicitation and Collaboration', tasks: [
    ['4.1', 'Prepare for Elicitation'], ['4.2', 'Conduct Elicitation'], ['4.3', 'Confirm Elicitation Results'],
    ['4.4', 'Communicate Business Analysis Information'], ['4.5', 'Manage Stakeholder Collaboration']] },
  { ch: 5, name: 'Requirements Life Cycle Management', tasks: [
    ['5.1', 'Trace Requirements'], ['5.2', 'Maintain Requirements'], ['5.3', 'Prioritize Requirements'],
    ['5.4', 'Assess Requirements Changes'], ['5.5', 'Approve Requirements']] },
  { ch: 6, name: 'Strategy Analysis', tasks: [
    ['6.1', 'Analyze Current State'], ['6.2', 'Define Future State'], ['6.3', 'Assess Risks'],
    ['6.4', 'Define Change Strategy']] },
  { ch: 7, name: 'Requirements Analysis and Design Definition', tasks: [
    ['7.1', 'Specify and Model Requirements'], ['7.2', 'Verify Requirements'], ['7.3', 'Validate Requirements'],
    ['7.4', 'Define Requirements Architecture'], ['7.5', 'Define Design Options'],
    ['7.6', 'Analyze Potential Value and Recommend Solution']] },
  { ch: 8, name: 'Solution Evaluation', tasks: [
    ['8.1', 'Measure Solution Performance'], ['8.2', 'Analyze Performance Measures'],
    ['8.3', 'Assess Solution Limitations'], ['8.4', 'Assess Enterprise Limitations'],
    ['8.5', 'Recommend Actions to Increase Solution Value']] }
];

function extract(lang) {
  const S = reader(lang);
  const EN = lang === 'en' ? S : reader('en');
  const BP = loadBlueprint();
  const d = { lang: lang };

  // ---- Dominio 1 ----------------------------------------------------------
  d.baDef = firstSentence(S.text(1, 3));
  d.baccm = S.table(1, 8, /^(Concetto|Concept)$/, 6).map(function (r) {
    // Nel riassunto italiano alcune definizioni hanno la traduzione dopo il trattino:
    // sulla mappa resta la definizione ufficiale, da sapere alla lettera.
    return { name: r[0], def: r[1].split(' — ')[0].replace(/\.?$/, '.') };
  });
  d.baccmIsModel = afterColon(sentences(S.text(1, 17)).pop());
  d.functions = S.table(1, 21, /^(Funzione|Function)$/, 9).map(function (r) { return { name: r[0], how: r[1] }; });
  d.valueKinds = S.table(1, 26, /^(Distinzione|Distinction)$/, 3).map(function (r) { return { name: r[0], meaning: r[1] }; });
  d.valueNote = S.text(1, 27);

  // ---- Dominio 2 ----------------------------------------------------------
  d.mindsetDef = firstSentence(S.text(2, 3));
  const valuesText = S.text(2, 7);
  d.valuesLead = valuesText.slice(0, valuesText.lastIndexOf(': ')) + '.';
  d.fronts = count(afterColon(S.text(2, 4)).split(', '), 6, 'fronti del mindset');
  d.sharedValues = count(afterColon(S.text(2, 7)).split(' · '), 9, 'valori condivisi');
  d.principles = S.table(2, 12, /^(Principio|Principle)$/, 7).map(function (r) { return { name: r[0], req: r[1] }; });
  d.principlesRef = S.text(2, 10, 'ref');
  d.fcomp = S.table(2, 17, /fondazionali|foundational/, 5).map(function (r) { return { name: r[0], def: r[1], ref: r[2] }; });
  const numbers = S.text(2, 18, 'key');
  d.numbersTitle = numbers.slice(0, numbers.indexOf(':'));
  d.numbers = count(afterColon(numbers).split(' · '), 7, 'numeri da non confondere');

  // ---- Dominio 3 ----------------------------------------------------------
  const who = S.text(3, 3);
  const whoMatch = lang === 'it' ? who.match(/chiunque (.+?)\. (.+)$/) : who.match(/: (.+?)\. (.+)$/);
  if (!whoMatch) fail('non trovo l\'elenco di chi fa business analysis');
  d.who = count(whoMatch[1].split(', '), 8, 'chi fa business analysis');
  d.whoModel = whoMatch[2];
  const enApproaches = EN.table(3, 6, /^Approach$/, 3);
  d.approaches = S.table(3, 6, /^(Approccio|Approach)$/, 3).map(function (r, i) {
    return { name: r[0], en: enApproaches[i][0], how: r[1], when: r[2] };
  });
  d.ftech = count(S.text(3, 9).split(' · '), 5, 'tecniche fondazionali');
  d.ftechNote = S.text(3, 10, 'trap');
  if (!/POA Guide/.test(d.ftechNote) || !/BDA Guide/.test(d.ftechNote)) fail('la nota sulle tecniche fondazionali non cita più POA e BDA Guide');
  d.org = S.table(3, 13, /^(Tema|Topic)$/, 4).map(function (r) { return { name: r[0], role: r[1] }; });
  d.deliveryTitle = S.text(3, 14, 'h3');
  const delivery = S.text(3, 15);
  const cut = delivery.indexOf('. ');
  d.delivery = count(delivery.slice(0, cut).split(' · '), 4, 'modelli di erogazione').map(function (x) {
    const m = x.match(/^(.+?)(?: \((.+)\))?$/);
    return { name: m[1], gloss: m[2] || '' };
  });
  d.deliveryNote = delivery.slice(cut + 2);
  const rd = S.table(3, 19, /^(Requisito|Requirement)$/, 3);
  d.reqHead = { req: S.sec(3).blocks[19].head[1], design: S.sec(3).blocks[19].head[2] };
  EN.table(3, 19, /^Requirement$/, 3);
  d.reqHeadEn = { req: EN.sec(3).blocks[19].head[1], design: EN.sec(3).blocks[19].head[2] };
  d.reqDesign = rd.map(function (r) { return { aspect: r[0], req: r[1], design: r[2] }; });
  d.reqNote = sentences(S.text(3, 20))[0];
  d.notSeventh = firstSentence(S.text(1, 9, 'key'));
  d.classesTitle = S.text(3, 21, 'h3');
  d.classes = S.table(3, 22, /^(Classe|Class)$/, 4).map(function (r) { return { name: r[0], def: r[1] }; });
  d.whyWhatHow = S.text(3, 23);
  d.traceTitle = S.text(3, 24, 'h3');
  d.trace = sentences(S.text(3, 25))[1];

  // ---- Competenze e tecniche ---------------------------------------------
  const compTitles = [1, 3, 5, 8, 11, 13].map(function (i) { return S.text('B', i, 'h3'); });
  d.compGroups = BP.competencies.map(function (g, k) {
    const t = compTitles[k];
    if (t.indexOf(g.ref + ' ' + g.group) !== 0) fail('gruppo di competenze fuori posto: ' + t);
    return { ref: g.ref, name: g.group, items: g.items };
  });
  d.fcomp.forEach(function (f) {
    const c = BP.competencies.flatMap(function (g) { return g.items; }).find(function (x) { return x.ref === f.ref; });
    if (!c || c.name !== f.name) fail('competenza fondazionale ' + f.name + ' non corrisponde a ' + f.ref);
  });
  const techName = {};
  BP.techniques.forEach(function (t) { techName[t.ref] = t.name; });
  const seen = {};
  d.techGroups = [1, 3, 5, 7].map(function (h) {
    return {
      title: S.text('A', h, 'h3'),
      items: S.table('A', h + 1, /^(Tecnica|Technique)$/).map(function (r) {
        const m = r[0].match(/^(10\.\d+) (.+)$/);
        if (!m || !techName[m[1]]) fail('tecnica sconosciuta nei riassunti: ' + r[0]);
        if (seen[m[1]]) fail('tecnica ripetuta: ' + r[0]);
        seen[m[1]] = true;
        return { ref: m[1], name: techName[m[1]] };
      })
    };
  });
  if (Object.keys(seen).length !== BP.techniques.length) fail('le tabelle dei riassunti non coprono tutte le 20 tecniche');
  d.techNote = sentences(S.text('A', 0))[1];
  // Le tecniche fondazionali che sono anche fra le 20 (Workshops/Interviews vale per due).
  const shared = {};
  d.ftech.forEach(function (f) {
    f.split('/').forEach(function (n) {
      Object.keys(techName).forEach(function (ref) { if (techName[ref] === n) shared[ref] = true; });
    });
  });
  if (Object.keys(shared).length !== 4) fail('attese 4 tecniche in comune, trovate ' + Object.keys(shared).length);
  d.sharedTech = shared;

  // ---- Pagina 2: domini, activity statement, task e liste -------------------
  d.domains = BP.domains.map(function (dm) {
    const s = S.sec(dm.id);
    const concept = d.baccm.find(function (c) { return c.name === dm.name; });
    return {
      id: dm.id, name: dm.name, weight: s.weight, questions: s.questions, source: s.source,
      def: concept ? concept.def : '',
      activities: Object.keys(dm.activities).map(function (k) {
        return { id: k, title: dm.activities[k].title, study: dm.activities[k].study };
      })
    };
  });
  d.kas = KNOWLEDGE_AREAS;
  const taskIds = {};
  KNOWLEDGE_AREAS.forEach(function (ka) { ka.tasks.forEach(function (t) { taskIds[t[0]] = t[1]; }); });
  d.domains.forEach(function (dm) {
    dm.activities.forEach(function (a) {
      a.study.forEach(function (ref) {
        const m = ref.match(/^BABOK ([3-8]\.\d)$/);
        if (m && !taskIds[m[1]]) fail('rimando a un task inesistente: ' + ref);
      });
    });
  });
  d.roles = S.table(7, 9, /^(Ruolo|Role)$/, 11).map(function (r) { return r[0]; });
  d.rolesNote = firstSentence(S.text(7, 8) + ' ').trim();
  d.elicitation = S.table(5, 3, /^(Tipo|Type)$/, 3).map(function (r) { return { name: r[0], techniques: r[2] }; });
  d.checks = S.table(5, 11, /^Task$/, 3).map(function (r) {
    return { task: r[0], question: r[1].slice(0, r[1].indexOf('?') + 1) };
  });
  d.priority = S.table(5, 23, /^(Fattore|Factor)$/, 8).map(function (r) { return r[0]; });
  d.quality = S.table(9, 6, /^(Caratteristica|Characteristic)$/, 9).map(function (r) { return r[0]; });
  d.measures = S.table(6, 5, /^(Tipo di misura|Type of measure)$/, 2).map(function (r) { return { name: r[0], what: r[1].split(':')[0] }; });
  const go = S.table(8, 3, /^Goal$/, 2);
  d.goalObjective = { goal: go[0][1], objective: go[0][2] };
  d.limits = S.table(8, 9, /^Task$/, 2).map(function (r) { return { task: r[0].slice(0, 3), what: r[1] }; });
  d.indicators = S.table(8, 23, /indicatore|indicator/, 6).map(function (r) { return r[0]; });
  return d;
}

/** Etichette proprie della mappa: titoli, legenda e nomi delle relazioni. */
const LABELS = {
  it: {
    docTitle: 'ECBA · Mappa concettuale',
    page: 'Pagina',
    p1Title: 'Concetti, mindset, competenze e tecniche',
    p1Sub: 'The Business Analysis Standard (domini 1–3) e BABOK Guide, capitoli 9 e 10 · nomi e definizioni dai riassunti di studio',
    p2Title: 'Domini d\'esame, activity statement e task del BABOK Guide',
    p2Sub: 'Rimandi di studio del Syllabus Map IIBA · i domini 4–9 portano i nomi dei sei concetti del BACCM',
    legendEdge: 'relazione descritta nei testi IIBA',
    legendBadge: 'dominio d\'esame · activity statement',
    legendStar: 'anche fra le 5 competenze fondazionali',
    legendDiamond: 'anche fra le 5 tecniche fondazionali',
    ba: 'Business analysis',
    baNotes: ['skill set per qualunque ruolo, non un job title', 'livelli strategico, tattico e operativo', 'non si ferma all\'implementazione'],
    baccm: 'BACCM',
    baccmSub: 'thinking model e organizing model',
    domain: 'Dominio',
    funcs: 'Le 9 funzioni critiche',
    valueKinds: 'Outcome e valore: tre distinzioni',
    mindset: 'Mindset',
    mindsetSub: 'si sviluppa con pratica deliberata su sei fronti',
    sharedValues: '9 valori condivisi (shared values)',
    principles: '7 principi',
    fcomp: '5 competenze fondazionali',
    ftech: '5 tecniche fondazionali',
    approaches: 'Approcci al lavoro',
    who: 'Chi fa business analysis',
    whoLead: 'Secondo lo Standard ne trae beneficio chiunque:',
    org: 'Considerazioni organizzative',
    req: 'Requisiti e design',
    comp29: '29 underlying competencies · BABOK Guide cap. 9',
    tech20: '20 tecniche valutate · BABOK Guide cap. 10',
    techGrouping: 'Raggruppate per uso come nei riassunti: il raggruppamento non è di IIBA',
    otherGuides: { 'Customer Journey Mapping': 'POA Guide', 'Data Storytelling': 'BDA Guide' },
    e: {
      relies: 'si basa sul',
      serves: 'svolge',
      causes: 'causa: motiva gli stakeholder ad agire',
      canCause: 'può causare: riduce o aumenta il valore delle soluzioni esistenti',
      satisfies: 'soddisfa',
      toStakeholder: 'per uno stakeholder',
      withinContext: 'in un contesto',
      context: 'influenza · ne è influenzato · lo fa capire',
      delivers: 'porta valore',
      drive: 'guidano',
      among29: 'sono 5 delle 29',
      common: '4 in comune',
      supports: 'supporta',
      represents: 'rappresenta',
      cyclical: 'interdipendenti e ciclici'
    },
    frontsLegend: 'i numeri sulle frecce sono i sei fronti',
    footer: 'Fonti: riassunti di studio del progetto (docs/summaries), The Business Analysis Standard, BABOK Guide v3, ECBA Syllabus Map.',
    p2: {
      questions: 'domande',
      kaBand: 'Le 6 knowledge area e i 30 task del BABOK Guide',
      kaBandSub: 'accanto a ogni task, le activity statement che lo citano nel Syllabus Map',
      seePage1: 'concetti, elenchi e correlazioni a pagina 1',
      other: 'Altri rimandi',
      standard: 'The Business Analysis Standard, cap.',
      babok1: 'BABOK Guide cap. 1 Introduction',
      babok2: 'BABOK Guide cap. 2 Business Analysis Key Concepts',
      agile: 'Agile Extension 2.6–2.7 (lettura facoltativa)',
      roles: '11 ruoli di stakeholder',
      elicitation: '3 tipi di elicitation',
      checks: 'Tre controlli da non confondere',
      priority: '8 fattori di prioritizzazione',
      quality: '9 caratteristiche di qualità',
      goal: 'Goal e objective',
      measures: 'Misure',
      indicators: '6 caratteristiche di un buon indicatore · 10.28',
      limits: 'Limitazioni'
    }
  },
  en: {
    docTitle: 'ECBA · Concept map',
    page: 'Page',
    p1Title: 'Concepts, mindset, competencies and techniques',
    p1Sub: 'The Business Analysis Standard (domains 1–3) and BABOK Guide, chapters 9 and 10 · names and definitions from the study summaries',
    p2Title: 'Exam domains, activity statements and BABOK Guide tasks',
    p2Sub: 'Study references from the IIBA Syllabus Map · domains 4–9 carry the names of the six BACCM concepts',
    legendEdge: 'relationship described in the IIBA texts',
    legendBadge: 'exam domain · activity statement',
    legendStar: 'also one of the 5 foundational competencies',
    legendDiamond: 'also one of the 5 foundational techniques',
    ba: 'Business analysis',
    baNotes: ['a skill set for any role, not a job title', 'strategic, tactical and operational levels', 'does not stop at implementation'],
    baccm: 'BACCM',
    baccmSub: 'a thinking model and an organizing model',
    domain: 'Domain',
    funcs: 'The 9 critical functions',
    valueKinds: 'Outcomes and value: three distinctions',
    mindset: 'Mindset',
    mindsetSub: 'developed through deliberate practice on six fronts',
    sharedValues: '9 shared values',
    principles: '7 principles',
    fcomp: '5 foundational competencies',
    ftech: '5 foundational techniques',
    approaches: 'Approaches to the work',
    who: 'Who performs business analysis',
    whoLead: 'According to the Standard, it benefits anyone engaged in:',
    org: 'Organizational considerations',
    req: 'Requirements and designs',
    comp29: '29 underlying competencies · BABOK Guide ch. 9',
    tech20: '20 techniques assessed · BABOK Guide ch. 10',
    techGrouping: 'Grouped by use as in the summaries: the grouping is not IIBA\'s',
    otherGuides: { 'Customer Journey Mapping': 'POA Guide', 'Data Storytelling': 'BDA Guide' },
    e: {
      relies: 'relies on',
      serves: 'serves',
      causes: 'causes: motivates stakeholders to act',
      canCause: 'can cause: reduces or increases the value of existing solutions',
      satisfies: 'satisfies',
      toStakeholder: 'to a stakeholder',
      withinContext: 'within a context',
      context: 'influences · is influenced by · explains',
      delivers: 'delivers value',
      drive: 'drive',
      among29: 'are 5 of the 29',
      common: '4 in common',
      supports: 'supports',
      represents: 'represents',
      cyclical: 'interdependent and cyclical'
    },
    frontsLegend: 'the numbers on the arrows are the six fronts',
    footer: 'Sources: the project\'s study summaries (docs/summaries), The Business Analysis Standard, BABOK Guide v3, ECBA Syllabus Map.',
    p2: {
      questions: 'questions',
      kaBand: 'The 6 knowledge areas and 30 tasks of the BABOK Guide',
      kaBandSub: 'next to each task, the activity statements citing it in the Syllabus Map',
      seePage1: 'concepts, lists and relationships on page 1',
      other: 'Other references',
      standard: 'The Business Analysis Standard, ch.',
      babok1: 'BABOK Guide ch. 1 Introduction',
      babok2: 'BABOK Guide ch. 2 Business Analysis Key Concepts',
      agile: 'Agile Extension 2.6–2.7 (optional reading)',
      roles: '11 stakeholder roles',
      elicitation: '3 types of elicitation',
      checks: 'Three checks not to confuse',
      priority: '8 prioritization factors',
      quality: '9 quality characteristics',
      goal: 'Goal and objective',
      measures: 'Measures',
      indicators: '6 characteristics of a good indicator · 10.28',
      limits: 'Limitations'
    }
  }
};

module.exports = function content(lang) {
  if (!LABELS[lang]) fail('lingua non prevista: ' + lang);
  return { d: extract(lang), L: LABELS[lang] };
};
module.exports.KNOWLEDGE_AREAS = KNOWLEDGE_AREAS;
