/**
 * UI dell'ECBA Trainer: routing tra le viste, rendering e gestione eventi.
 */
(function () {
  var BP = window.ECBA_BLUEPRINT;
  var POOL = window.ECBA_QUESTIONS || [];
  // La simulazione d'esame ha un pool suo, scritto sul modello della simulazione
  // ufficiale IIBA; l'esercizio per dominio e le sezioni trasversali non lo usano.
  var SIM = window.ECBA_EXAM_QUESTIONS || [];

  /**
   * Le due sezioni trasversali. Tecniche e competenze non sono domini: il
   * blueprint le valuta dentro i nove domini, quindi le loro domande stanno
   * fuori dal pool della simulazione, che altrimenti perderebbe la
   * distribuzione ufficiale delle 50 domande.
   */
  var TOPICS = {
    techniques: {
      mode: 'technique',
      pool: window.ECBA_TECHNIQUE_QUESTIONS || [],
      title: 'Le 20 tecniche',
      intro: 'Le tecniche del capitolo 10 del BABOK Guide valutate all\'esame. Il blueprint chiede di conoscerne purpose, description e usage considerations.',
      listTitle: 'Allenati su una singola tecnica',
      listHint: 'Ogni tecnica ha cinque domande. La percentuale è il tuo storico.',
      // Voci della lista: una per tecnica.
      entries: function () {
        return BP.techniques.map(function (t) {
          return { ref: t.ref, label: t.ref + ' ' + t.name };
        });
      }
    },
    competencies: {
      mode: 'competency',
      pool: window.ECBA_COMPETENCY_QUESTIONS || [],
      title: 'Le 29 competenze',
      intro: 'Le underlying competencies del capitolo 9 del BABOK Guide, nei sei gruppi. Il blueprint chiede di conoscerne purpose, definition ed effectiveness measures.',
      listTitle: 'Allenati per gruppo o per competenza',
      listHint: 'Tocca un gruppo per esercitarti su tutte le sue competenze, o una singola voce per il drill mirato.',
      // Voci della lista: il gruppo, poi le competenze che contiene.
      entries: function () {
        var out = [];
        BP.competencies.forEach(function (g) {
          out.push({ ref: g.ref, label: g.ref + ' ' + g.group, isGroup: true });
          g.items.forEach(function (c) {
            out.push({ ref: c.ref, label: c.ref + ' ' + c.name });
          });
        });
        return out;
      }
    }
  };

  var view = document.getElementById('view');
  var topbarTitle = document.getElementById('topbar-title');
  var btnBack = document.getElementById('btn-back');
  var btnTheme = document.getElementById('btn-theme');
  var timerEl = document.getElementById('timer');

  var session = null;      // sessione attiva
  var lastResult = null;   // risultato dell'ultima consegna
  var reviewMode = false;  // rilettura delle risposte dopo la consegna
  var timerHandle = null;

  // ---------------------------------------------------------------- utility

  function domain(id) {
    return BP.domains.filter(function (d) { return d.id === id; })[0];
  }

  /** Tutte le domande disponibili, di qualunque sezione. */
  function allQuestions() {
    return POOL
      .concat(SIM)
      .concat(TOPICS.techniques.pool)
      .concat(TOPICS.competencies.pool);
  }

  function questionById(id) {
    var all = allQuestions();
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id) return all[i];
    }
    return null;
  }

  /** Il pool a cui appartiene la sessione corrente, per correzione e ripasso. */
  function sessionPool() {
    if (!session) return POOL;
    if (session.mode === 'technique') return TOPICS.techniques.pool;
    if (session.mode === 'competency') return TOPICS.competencies.pool;
    // Il ripasso può mescolare domande di sezioni diverse; una simulazione
    // iniziata prima di un aggiornamento può contenere domande dell'altro pool.
    return session.mode === 'practice' ? POOL : allQuestions();
  }

  /**
   * La sessione lasciata a metà, se ce n'è una che si può riprendere.
   * Un aggiornamento dell'app può aver tolto dal pool domande che la sessione
   * conteneva: prima di proporla la si riallinea, e la si scarta se non ne
   * resta nulla.
   */
  function loadResumableSession() {
    var saved = Storage.loadSession();
    if (!saved || saved.finished || !saved.questionIds) return null;

    var removed = Engine.reconcile(saved, allQuestions());
    if (removed < 0) {
      Storage.clearSession();
      return null;
    }
    if (removed > 0) {
      saved.withdrawn = (saved.withdrawn || 0) + removed;
      Storage.saveSession(saved);
    }
    return saved;
  }

  function tpl(name) {
    return document.getElementById('tpl-' + name).content.cloneNode(true);
  }

  function render(node, title, showBack) {
    view.innerHTML = '';
    view.className = '';
    mapView = null;
    sumView = null;
    view.appendChild(node);
    topbarTitle.textContent = title;
    btnBack.hidden = !showBack;
    window.scrollTo(0, 0);
  }

  function formatClock(ms) {
    var total = Math.floor(ms / 1000);
    var m = Math.floor(total / 60);
    var s = total % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function pct(n) { return Math.round(n * 100) + '%'; }

  function barRow(label, value, ratio, tone) {
    var wrap = document.createElement('div');
    wrap.className = 'bar-row';
    wrap.innerHTML =
      '<span class="label"></span><span class="value"></span>' +
      '<span class="bar"><i></i></span>';
    wrap.querySelector('.label').textContent = label;
    wrap.querySelector('.value').textContent = value;
    var fill = wrap.querySelector('.bar > i');
    fill.style.width = Math.round(Math.max(0, Math.min(1, ratio)) * 100) + '%';
    if (tone) fill.className = tone;
    return wrap;
  }

  /** Nome leggibile di una tecnica, di una competenza o di un loro gruppo. */
  function refLabel(ref) {
    var tech = BP.techniques.filter(function (t) { return t.ref === ref; })[0];
    if (tech) return tech.ref + ' ' + tech.name;

    for (var i = 0; i < BP.competencies.length; i++) {
      var g = BP.competencies[i];
      if (g.ref === ref) return g.ref + ' ' + g.group;
      var item = g.items.filter(function (c) { return c.ref === ref; })[0];
      if (item) return item.ref + ' ' + item.name;
    }
    return ref;
  }

  function modeLabel(mode) {
    return mode === 'exam' ? 'Simulazione d\'esame' :
           mode === 'practice' ? 'Esercizio per dominio' :
           mode === 'technique' ? 'Tecniche' :
           mode === 'competency' ? 'Competenze' : 'Ripasso errori';
  }

  function poolCountByDomain(id, pool) {
    return (pool || POOL).filter(function (q) { return q.domain === id; }).length;
  }

  // ------------------------------------------------------------------ tema

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    // La meta theme-color colora la barra di stato del browser: c'è nella
    // pagina dell'app, ma non ovunque la pagina possa essere incorporata.
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0f1115' : '#f6f7f9');
  }

  var savedTheme = Storage.theme();
  applyTheme(savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  btnTheme.addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    Storage.setTheme(next);
  });

  // ------------------------------------------------------------------ home

  function showHome() {
    if (reloadOnHome) { location.reload(); return; }
    stopTimer();
    session = null;
    reviewMode = false;

    var node = tpl('home');

    var saved = loadResumableSession();
    if (saved) {
      var card = node.getElementById('resume-card');
      card.hidden = false;
      var answered = Object.keys(saved.answers).length;
      var label = modeLabel(saved.mode);
      var extra = '';
      if (saved.deadline) {
        var left = Math.max(0, saved.deadline - Date.now());
        extra = left > 0 ? ' · ' + formatClock(left) + ' rimanenti' : ' · tempo scaduto';
      }
      if (saved.withdrawn) {
        extra += ' · ' + saved.withdrawn + (saved.withdrawn === 1
          ? ' domanda ritirata dal pool con un aggiornamento'
          : ' domande ritirate dal pool con un aggiornamento');
      }
      node.getElementById('resume-detail').textContent =
        label + ' · ' + answered + '/' + saved.questionIds.length + ' risposte' + extra;

      node.getElementById('btn-resume').addEventListener('click', function () {
        session = saved;
        if (session.deadline && Date.now() >= session.deadline) return submit();
        showQuiz();
      });
      node.getElementById('btn-discard').addEventListener('click', function () {
        Storage.clearSession();
        showHome();
      });
    }

    node.querySelectorAll('.mode-card').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-mode');
        if (mode === 'exam') startExam();
        else if (mode === 'practice') showPracticeSetup();
        else if (mode === 'techniques' || mode === 'competencies') showTopic(mode);
        else if (mode === 'review') startReview();
        else if (mode === 'map') showConceptMap();
        else if (mode === 'summaries') showSummaries(null);
        else if (mode === 'weak') showSummaries('review');
        else showBlueprint();
      });
    });

    var coverage = node.getElementById('coverage-list');
    BP.domains.forEach(function (d) {
      var have = poolCountByDomain(d.id, SIM);
      coverage.appendChild(barRow(
        d.id + '. ' + d.name,
        have + ' domande · ' + pct(d.weight) + ' dell\'esame',
        Math.min(1, have / Math.max(d.questions * 2, 1)),
        have >= d.questions ? 'ok' : have > 0 ? 'warn' : 'bad'
      ));
    });
    var note = document.createElement('p');
    note.className = 'muted small';
    note.style.marginTop = '.8rem';
    note.textContent = 'Domande della simulazione d\'esame, nello stile della simulazione ufficiale IIBA. ' +
      'Un dominio è pronto quando ha almeno il doppio delle domande che compaiono all\'esame. ' +
      'Totale: ' + SIM.length + ' domande per la simulazione e ' + POOL.length + ' per l\'esercizio per dominio.';
    coverage.parentNode.appendChild(note);

    render(node, 'ECBA Trainer', false);
  }

  // ----------------------------------------------------------- avvio sessioni

  function startExam() {
    var questions = Engine.buildExam(SIM);
    if (!questions.length) return alert('Il pool domande è vuoto.');
    session = Engine.createSession('exam', questions);
    Storage.saveSession(session);
    showQuiz();
  }

  /** Avvia una sessione di esercizio sui domini indicati. */
  function startPractice(domainIds) {
    var count = parseInt(view.querySelector('#practice-count').value, 10);
    var questions = Engine.buildPractice(POOL, domainIds, count);
    if (!questions.length) return alert('Nessuna domanda disponibile per i domini scelti.');
    session = Engine.createSession('practice', questions);
    Storage.saveSession(session);
    showQuiz();
  }

  function showPracticeSetup() {
    var node = tpl('practice-setup');
    var cards = node.getElementById('domain-cards');
    var stats = Storage.stats();

    BP.domains.forEach(function (d) {
      var available = poolCountByDomain(d.id);
      var s = stats[d.id];
      var ratio = s && s.seen ? s.correct / s.seen : null;

      var card = document.createElement('button');
      card.className = 'domain-card';
      card.disabled = !available;
      card.innerHTML =
        '<span class="dc-num"></span>' +
        '<span class="dc-body">' +
          '<strong class="dc-name"></strong>' +
          '<span class="muted small dc-meta"></span>' +
          '<span class="bar"><i></i></span>' +
        '</span>' +
        '<span class="dc-score"></span>';

      card.querySelector('.dc-num').textContent = d.id;
      card.querySelector('.dc-name').textContent = d.name;
      card.querySelector('.dc-meta').textContent =
        pct(d.weight) + ' dell\'esame · ' + available + ' domande disponibili';

      var fill = card.querySelector('.bar > i');
      if (ratio === null) {
        fill.style.width = '0';
        card.querySelector('.dc-score').textContent = '—';
        card.querySelector('.dc-score').title = 'Mai esercitato';
      } else {
        fill.style.width = Math.round(ratio * 100) + '%';
        fill.className = ratio >= 0.8 ? 'ok' : ratio >= 0.6 ? 'warn' : 'bad';
        card.querySelector('.dc-score').textContent = pct(ratio);
        card.querySelector('.dc-score').title = s.correct + ' corrette su ' + s.seen + ' viste';
      }

      card.addEventListener('click', function () { startPractice([d.id]); });
      cards.appendChild(card);
    });

    node.getElementById('btn-practice-all').addEventListener('click', function () {
      startPractice(BP.domains.map(function (d) { return d.id; }));
    });

    render(node, 'Esercizio per dominio', true);
  }

  /** Sezione trasversale: test misto da 10 domande, oppure drill su una voce. */
  function showTopic(key) {
    var topic = TOPICS[key];
    var node = tpl('topic');
    var stats = Storage.topicStats();

    node.getElementById('topic-title').textContent = topic.title;
    node.getElementById('topic-intro').textContent = topic.intro;
    node.getElementById('topic-list-title').textContent = topic.listTitle;
    node.getElementById('topic-list-hint').textContent = topic.listHint;

    var testBtn = node.getElementById('btn-topic-test');
    testBtn.textContent = 'Test da ' + BP.topicTestSize + ' domande su tutto il capitolo';
    testBtn.addEventListener('click', function () { startTopic(key, null); });

    var list = node.getElementById('topic-list');
    topic.entries().forEach(function (e) {
      var available = topic.pool.filter(function (q) {
        return q.ref === e.ref || q.ref.indexOf(e.ref + '.') === 0;
      }).length;

      var row = document.createElement('button');
      row.className = 'topic-row' + (e.isGroup ? ' group' : '');
      row.disabled = !available;
      row.innerHTML = '<span class="tr-label"></span><span class="tr-score"></span>';
      row.querySelector('.tr-label').textContent = e.label;

      // Statistica aggregata: per un gruppo somma le competenze che contiene.
      var seen = 0, correct = 0;
      Object.keys(stats).forEach(function (ref) {
        if (ref === e.ref || ref.indexOf(e.ref + '.') === 0) {
          seen += stats[ref].seen;
          correct += stats[ref].correct;
        }
      });
      var score = row.querySelector('.tr-score');
      if (seen) {
        score.textContent = pct(correct / seen);
        score.className = 'tr-score ' + (correct / seen >= 0.8 ? 'ok' : correct / seen >= 0.6 ? 'warn' : 'bad');
        score.title = correct + ' corrette su ' + seen + ' viste';
      } else {
        score.textContent = available ? available + ' dom.' : '—';
      }

      row.addEventListener('click', function () { startTopic(key, e.ref); });
      list.appendChild(row);
    });

    render(node, topic.title, true);
  }

  function startTopic(key, ref) {
    var topic = TOPICS[key];
    var questions = Engine.buildTopicTest(topic.pool, ref, BP.topicTestSize);
    if (!questions.length) return alert('Nessuna domanda disponibile.');
    session = Engine.createSession(topic.mode, questions);
    Storage.saveSession(session);
    showQuiz();
  }

  function startReview() {
    var missed = Storage.weakQuestionIds();
    var questions = Engine.buildReview(allQuestions(), missed);
    if (!questions.length) {
      var empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.innerHTML = '<h2>Nessun errore da rivedere</h2>' +
        '<p class="muted">Completa una simulazione o una sessione di allenamento: ' +
        'le domande sbagliate o segnalate finiranno qui.</p>';
      var back = document.createElement('button');
      back.className = 'btn primary';
      back.textContent = 'Torna alla home';
      back.addEventListener('click', showHome);
      empty.appendChild(back);
      return render(empty, 'Ripasso errori', true);
    }
    session = Engine.createSession('review', questions);
    Storage.saveSession(session);
    showQuiz();
  }

  // ------------------------------------------------------------------ timer

  function startTimer() {
    stopTimer();
    if (!session || !session.deadline) { timerEl.hidden = true; return; }
    timerEl.hidden = false;
    tick();
    timerHandle = setInterval(tick, 1000);
  }

  function tick() {
    var left = Engine.remainingMs(session);
    timerEl.textContent = formatClock(left);
    timerEl.classList.toggle('warning', left <= 10 * 60000 && left > 5 * 60000);
    timerEl.classList.toggle('critical', left <= 5 * 60000);
    if (left <= 0) {
      stopTimer();
      alert('Tempo scaduto. L\'esame viene consegnato automaticamente.');
      submit();
    }
  }

  function stopTimer() {
    if (timerHandle) clearInterval(timerHandle);
    timerHandle = null;
    timerEl.hidden = true;
    timerEl.className = 'timer';
  }

  // ------------------------------------------------------------------- quiz

  function showQuiz() {
    var node = tpl('quiz');
    render(node, reviewMode ? 'Revisione risposte' : modeLabel(session.mode), true);
    if (!reviewMode) startTimer();
    else stopTimer();

    view.querySelector('#btn-prev').addEventListener('click', function () { move(-1); });
    view.querySelector('#btn-next').addEventListener('click', function () { move(1); });
    view.querySelector('#btn-grid').addEventListener('click', showGrid);
    view.querySelector('#btn-flag').addEventListener('click', toggleFlag);

    paintQuestion();
  }

  function currentQuestion() {
    return questionById(session.questionIds[session.index]);
  }

  /** In allenamento e in revisione la risposta corretta è visibile. */
  function isRevealed(q) {
    return reviewMode || (session.mode !== 'exam' && !!session.revealed[q.id]);
  }

  function paintQuestion() {
    var q = currentQuestion();
    var total = session.questionIds.length;

    view.querySelector('#progress-fill').style.width =
      ((session.index + 1) / total * 100) + '%';
    view.querySelector('#q-counter').textContent =
      'Domanda ' + (session.index + 1) + ' di ' + total;

    var tag = view.querySelector('#q-tag');
    if (q.domain !== undefined) {
      var d = domain(q.domain);
      tag.textContent = d.id + '. ' + d.name + ' · ' + q.activity;
      var act = d.activities[q.activity];
      tag.title = act ? act.title + ' — ' + act.detail : '';
    } else {
      // Domande di tecniche o competenze: l'etichetta è il riferimento BABOK.
      tag.textContent = refLabel(q.ref);
      tag.title = q.source;
    }

    view.querySelector('#q-stem').textContent = q.stem;

    var flagBtn = view.querySelector('#btn-flag');
    flagBtn.setAttribute('aria-pressed', session.flagged[q.id] ? 'true' : 'false');
    flagBtn.hidden = reviewMode;

    var revealed = isRevealed(q);
    var given = session.answers[q.id] || null;
    var box = view.querySelector('#q-options');
    box.innerHTML = '';

    Engine.displayOptions(session, q).forEach(function (opt) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', given === opt.optionId ? 'true' : 'false');
      btn.innerHTML = '<span class="key"></span><span class="txt"></span>';
      btn.querySelector('.key').textContent = opt.letter;
      btn.querySelector('.txt').textContent = opt.text;

      if (revealed) {
        btn.disabled = true;
        if (opt.optionId === q.answer) btn.classList.add('correct');
        else if (opt.optionId === given) btn.classList.add('incorrect');
      } else if (given === opt.optionId) {
        btn.classList.add('selected');
      }

      btn.addEventListener('click', function () { choose(opt.optionId); });
      box.appendChild(btn);
    });

    paintExplanation(q, revealed, given);

    view.querySelector('#btn-prev').disabled = session.index === 0;
    view.querySelector('#btn-next').textContent =
      session.index === total - 1 ? (reviewMode ? 'Fine revisione' : 'Vai alla consegna') : 'Successiva';
  }

  /**
   * Le spiegazioni citano le opzioni con segnaposto tipo {A}, riferiti alla
   * numerazione originale del pool. Poiché ogni sessione mescola le opzioni,
   * qui li rimappiamo sulla lettera effettivamente mostrata a schermo.
   */
  function resolveLetters(text, q) {
    return text.replace(/\{([A-H])\}/g, function (_, original) {
      return Engine.letterFor(session, q, original);
    });
  }

  function paintExplanation(q, revealed, given) {
    var box = view.querySelector('#q-explain');
    if (!revealed) { box.hidden = true; box.innerHTML = ''; return; }

    var right = given === q.answer;
    var correctLetter = Engine.letterFor(session, q, q.answer);
    box.hidden = false;
    box.className = 'explain ' + (right ? 'correct' : 'incorrect');
    box.innerHTML = '<h4></h4><p class="expl-text"></p><span class="src"></span>';
    box.querySelector('h4').textContent = right
      ? 'Corretta — risposta ' + correctLetter
      : (given ? 'Sbagliata — la risposta corretta è ' + correctLetter
               : 'Senza risposta — la corretta è ' + correctLetter);
    box.querySelector('.expl-text').textContent = resolveLetters(q.explanation, q);
    box.querySelector('.src').textContent = 'Riferimento: ' + q.source;
  }

  function choose(optionId) {
    var q = currentQuestion();
    if (isRevealed(q)) return;

    session.answers[q.id] = optionId;
    // Fuori dalla simulazione la spiegazione compare subito.
    if (session.mode !== 'exam') session.revealed[q.id] = true;
    Storage.saveSession(session);
    paintQuestion();
  }

  function toggleFlag() {
    var q = currentQuestion();
    if (session.flagged[q.id]) delete session.flagged[q.id];
    else session.flagged[q.id] = true;
    Storage.saveSession(session);
    paintQuestion();
  }

  function move(delta) {
    var next = session.index + delta;
    if (next < 0) return;
    if (next >= session.questionIds.length) {
      return reviewMode ? showResults(lastResult) : showGrid();
    }
    session.index = next;
    Storage.saveSession(session);
    paintQuestion();
  }

  // -------------------------------------------------------------- panoramica

  function showGrid() {
    var node = tpl('grid');
    var total = session.questionIds.length;
    var answered = Object.keys(session.answers).length;
    var flagged = Object.keys(session.flagged).length;

    node.getElementById('grid-summary').textContent = reviewMode && lastResult
      ? lastResult.correct + ' corrette su ' + total + '. Tocca un numero per rileggere la domanda.'
      : answered + ' risposte su ' + total +
        (flagged ? ' · ' + flagged + ' segnalate per revisione' : '') +
        (answered < total ? ' · ' + (total - answered) + ' ancora senza risposta' : '');

    var grid = node.getElementById('qgrid');
    session.questionIds.forEach(function (id, i) {
      var cell = document.createElement('button');
      cell.className = 'qcell';
      cell.textContent = i + 1;
      if (session.answers[id]) cell.classList.add('answered');
      if (session.flagged[id]) cell.classList.add('flagged');
      if (reviewMode) {
        var q = questionById(id);
        cell.classList.remove('answered');
        cell.classList.add(session.answers[id] === q.answer ? 'correct' : 'incorrect');
      }
      cell.addEventListener('click', function () {
        session.index = i;
        Storage.saveSession(session);
        showQuiz();
      });
      grid.appendChild(cell);
    });

    if (reviewMode) {
      node.getElementById('grid-legend').innerHTML =
        '<span><i class="dot ok"></i> Corretta</span>' +
        '<span><i class="dot bad"></i> Sbagliata o senza risposta</span>';
    }

    node.getElementById('btn-grid-close').addEventListener('click', showQuiz);

    var submitBtn = node.getElementById('btn-submit');
    if (reviewMode) {
      submitBtn.textContent = 'Torna ai risultati';
      submitBtn.addEventListener('click', function () { showResults(lastResult); });
    } else {
      submitBtn.addEventListener('click', function () {
        var left = total - answered;
        var msg = left
          ? 'Hai ' + left + ' domande senza risposta. Consegnare comunque?'
          : 'Consegnare le risposte?';
        if (confirm(msg)) submit();
      });
    }

    render(node, 'Panoramica', true);
    stopTimer();
    if (!reviewMode) startTimer();
  }

  // -------------------------------------------------------------- risultati

  function submit() {
    stopTimer();
    session.finished = true;
    lastResult = Engine.grade(session, sessionPool());
    Storage.recordAttempt(lastResult);
    Storage.updateMissed(lastResult.answers);
    Storage.clearSession();
    showResults(lastResult);
  }

  function showResults(result) {
    reviewMode = false;
    var node = tpl('results');

    var percent = Math.round(result.percent * 100);
    var ring = node.getElementById('score-ring');
    ring.style.setProperty('--pct', percent);
    ring.style.setProperty('--ring-color',
      result.passed ? 'var(--ok)' : percent >= 60 ? 'var(--warn)' : 'var(--bad)');
    node.getElementById('score-value').textContent = result.correct + '/' + result.total;

    if (result.mode === 'exam') {
      node.getElementById('score-verdict').textContent = result.passed
        ? 'Sopra la soglia di riferimento'
        : 'Sotto la soglia di riferimento';
      node.getElementById('score-detail').textContent =
        percent + '% corrette · tempo impiegato ' + formatClock(result.durationMs) +
        ' · soglia di autovalutazione ' + pct(BP.exam.referencePassMark) +
        '. IIBA non pubblica il punteggio minimo reale: il risultato ufficiale è scalato.';
    } else {
      // Fuori dalla simulazione la soglia dell'esame non è un metro sensato.
      node.getElementById('score-verdict').textContent = modeLabel(result.mode) + ' completato';
      node.getElementById('score-detail').textContent =
        percent + '% corrette · tempo impiegato ' + formatClock(result.durationMs) +
        '. Le domande sbagliate finiscono nel ripasso errori.';
    }

    // Le sezioni trasversali non hanno domini né activity statement:
    // al loro posto il report mostra il dettaglio per riferimento BABOK.
    var refKeys = Object.keys(result.refs || {});
    var hasDomains = Object.keys(result.domains).length > 0;
    node.getElementById('domain-card').hidden = !hasDomains;
    node.getElementById('activity-card').hidden = !hasDomains;

    if (refKeys.length) {
      node.getElementById('ref-card').hidden = false;
      node.getElementById('ref-card-title').textContent =
        result.mode === 'technique' ? 'Risultato per tecnica' : 'Risultato per competenza';
      var rb = node.getElementById('ref-breakdown');
      refKeys.sort().forEach(function (ref) {
        var s = result.refs[ref];
        var ratio = s.correct / s.seen;
        rb.appendChild(barRow(
          refLabel(ref),
          s.correct + '/' + s.seen + ' · ' + pct(ratio),
          ratio,
          ratio >= 0.8 ? 'ok' : ratio >= 0.6 ? 'warn' : 'bad'
        ));
      });
    }

    var db = node.getElementById('domain-breakdown');
    BP.domains.forEach(function (d) {
      var s = result.domains[d.id];
      if (!s) return;
      var ratio = s.correct / s.seen;
      db.appendChild(barRow(
        d.id + '. ' + d.name,
        s.correct + '/' + s.seen + ' · ' + pct(ratio),
        ratio,
        ratio >= 0.8 ? 'ok' : ratio >= 0.6 ? 'warn' : 'bad'
      ));
    });

    var ab = node.getElementById('activity-breakdown');
    var weak = Object.keys(result.activities)
      .filter(function (k) { return result.activities[k].wrong > 0; })
      .sort(function (a, b) { return result.activities[b].wrong - result.activities[a].wrong; });

    if (!weak.length) {
      ab.innerHTML = '<p class="muted">Nessun errore: tutte le activity statement coperte correttamente.</p>';
    } else {
      weak.forEach(function (key) {
        var a = result.activities[key];
        var dom = domain(parseInt(key.split('.')[0], 10));
        var act = dom.activities[key];
        var row = document.createElement('div');
        row.className = 'weak-row';
        row.innerHTML = '<strong></strong> <span class="muted small act-title"></span>' +
          '<span class="study"></span>';
        row.querySelector('strong').textContent =
          key + ' — ' + a.wrong + ' error' + (a.wrong === 1 ? 'e' : 'i') + ' su ' + a.seen;
        row.querySelector('.act-title').textContent = act ? act.title : '';
        // L'ECBA Syllabus Map indica su quali sezioni studiare per ogni activity.
        row.querySelector('.study').textContent =
          act && act.study ? 'Da studiare: ' + act.study.join(' · ') : '';
        ab.appendChild(row);
      });
    }

    node.getElementById('btn-review-answers').addEventListener('click', function () {
      reviewMode = true;
      session.index = 0;
      showQuiz();
    });
    node.getElementById('btn-home').addEventListener('click', showHome);

    render(node, 'Risultati', true);
  }

  // -------------------------------------------------------------- blueprint

  function showBlueprint() {
    var node = tpl('blueprint');
    var stats = Storage.stats();

    var box = node.getElementById('bp-domains');
    BP.domains.forEach(function (d) {
      var s = stats[d.id];
      var ratio = s && s.seen ? s.correct / s.seen : 0;
      var value = pct(d.weight) + ' · ' + d.questions + ' domande su 50' +
        (s && s.seen ? ' · tuo storico ' + pct(ratio) + ' (' + s.seen + ' viste)' : ' · mai esercitato');
      box.appendChild(barRow(d.id + '. ' + d.name, value,
        s && s.seen ? ratio : 0,
        !s || !s.seen ? '' : ratio >= 0.8 ? 'ok' : ratio >= 0.6 ? 'warn' : 'bad'));
    });
    var src = document.createElement('p');
    src.className = 'muted small';
    src.style.marginTop = '.8rem';
    src.textContent = 'Domini 1-3: The Business Analysis Standard. Domini 4-9: BABOK Guide, ' +
      'applicazione pratica del BACCM.';
    box.parentNode.appendChild(src);

    var tech = node.getElementById('bp-techniques');
    BP.techniques.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t.ref + ' ' + t.name;
      tech.appendChild(li);
    });

    var comp = node.getElementById('bp-competencies');
    BP.competencies.forEach(function (g) {
      var div = document.createElement('div');
      div.className = 'comp-group';
      div.innerHTML = '<strong></strong><p></p>';
      div.querySelector('strong').textContent = g.group;
      div.querySelector('p').textContent = g.items.map(function (c) { return c.name; }).join(' · ');
      comp.appendChild(div);
    });

    var hist = node.getElementById('bp-history');
    var entries = Storage.history();
    if (!entries.length) {
      hist.innerHTML = '<p class="muted">Nessuna sessione completata.</p>';
    } else {
      entries.slice(0, 10).forEach(function (h) {
        var row = document.createElement('div');
        row.className = 'hist-row';
        row.innerHTML = '<span></span><span class="mono"></span>';
        row.children[0].textContent = modeLabel(h.mode) + ' · ' + new Date(h.date).toLocaleDateString('it-IT', {
          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
        });
        row.children[1].textContent = h.correct + '/' + h.total +
          ' (' + Math.round(h.correct / h.total * 100) + '%)';
        hist.appendChild(row);
      });
    }

    // Riepilogo di ciò che l'azzeramento cancellerebbe, così la scelta è informata.
    var topicStats = Storage.topicStats();
    var seenTotal = 0;
    Object.keys(stats).forEach(function (k) { seenTotal += stats[k].seen; });
    Object.keys(topicStats).forEach(function (k) { seenTotal += topicStats[k].seen; });
    var missedCount = Engine.buildReview(allQuestions(), Storage.weakQuestionIds()).length;
    var nothingToReset = !entries.length && !seenTotal && !missedCount;

    var summary = node.getElementById('reset-summary');
    if (nothingToReset) {
      summary.innerHTML = '<p class="muted">Non c\'è ancora nulla da azzerare.</p>';
    } else {
      [
        [entries.length, 'sessioni nello storico'],
        [seenTotal, 'risposte registrate nelle statistiche'],
        [missedCount, 'domande nel ripasso errori']
      ].forEach(function (row) {
        var line = document.createElement('div');
        line.className = 'reset-line';
        line.innerHTML = '<strong class="mono"></strong> <span class="muted small"></span>';
        line.querySelector('strong').textContent = row[0];
        line.querySelector('span').textContent = row[1];
        summary.appendChild(line);
      });
    }

    var resetBtn = node.getElementById('btn-reset-stats');
    resetBtn.disabled = nothingToReset;
    resetBtn.addEventListener('click', function () {
      var msg = 'Azzerare tutti i risultati?\n\n' +
        '• ' + entries.length + ' sessioni nello storico\n' +
        '• ' + seenTotal + ' risposte registrate\n' +
        '• ' + missedCount + ' domande nel ripasso errori\n\n' +
        'Le domande e il tema restano invariati. L\'operazione non è reversibile.';
      if (confirm(msg)) {
        Storage.resetStats();
        showBlueprint();
      }
    });

    render(node, 'Blueprint', true);
  }

  // ------------------------------------------------------- mappa concettuale

  /**
   * La mappa arriva già impaginata da docs/concept-map/src/build.js: una pagina
   * HTML per lingua in data/concept-map, con le posizioni congelate. Si mostra
   * dentro uno shadow root, così gli stili dell'app e quelli della mappa non si
   * toccano, e si ingrandisce con una trasformazione, senza ricalcolare nulla.
   * Lo zoom (pulsanti, pizzico, doppio tocco, Ctrl + rotella) è gestito qui:
   * quello del browser ingrandirebbe anche la barra e i comandi.
   */
  var MAP_FILES = {
    it: { html: 'data/concept-map/it.html', pdf: 'docs/concept-map/ECBA%20-%20Mappa%20concettuale.pdf' },
    en: { html: 'data/concept-map/en.html', pdf: 'docs/concept-map/ECBA%20-%20Concept%20Map.pdf' }
  };
  var MAP_MAX_SCALE = 2;
  var MAP_STEP = 1.4;
  // Le pagine come fogli su un piano di lavoro. `all: initial` impedisce alla
  // mappa di ereditare font e colori dall'app.
  var MAP_HOST_CSS = ':host { all: initial; display: block; }' +
    '.cmap { display: flex; flex-direction: column; align-items: flex-start; gap: 28px; padding: 28px; width: max-content; }' +
    '.cmap .page { border-radius: 3px; box-shadow: 0 1px 3px rgba(15, 23, 42, .16), 0 10px 30px rgba(15, 23, 42, .12); }';
  var mapHtml = {};          // pagine già scaricate, per lingua
  var mapFontsReady = null;  // caricamento dei font della mappa
  var mapView = null;        // stato della vista aperta

  /** I font della mappa vanno dichiarati nel documento: dentro uno shadow root i @font-face non valgono. */
  function loadMapFonts() {
    if (mapFontsReady) return mapFontsReady;
    mapFontsReady = new Promise(function (resolve, reject) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'data/concept-map/fonts.css';
      link.onload = function () { resolve(link); };
      link.onerror = function () { link.remove(); reject(new Error('fonts.css')); };
      document.head.appendChild(link);
    }).then(function (link) {
      // I font si scaricano solo quando servono: li chiediamo subito, così la
      // mappa compare con il suo font e non con uno di ripiego.
      var faces = Array.prototype.filter.call(link.sheet.cssRules, function (r) { return r.type === 5; });
      return Promise.all(faces.map(function (r) {
        return document.fonts.load(r.style.getPropertyValue('font-weight') + ' 16px ' + r.style.getPropertyValue('font-family'));
      }));
    });
    mapFontsReady.catch(function () { mapFontsReady = null; });
    return mapFontsReady;
  }

  function loadMapHtml(lang) {
    if (mapHtml[lang]) return Promise.resolve(mapHtml[lang]);
    return fetch(MAP_FILES[lang].html).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.text();
    }).then(function (html) {
      mapHtml[lang] = html;
      return html;
    });
  }

  function showConceptMap() {
    render(tpl('map'), 'Mappa concettuale', true);
    view.classList.add('map-mode');
    var root = view.querySelector('.map-view');
    var st = mapView = {
      root: root,
      vp: root.querySelector('#map-viewport'),
      canvas: root.querySelector('#map-canvas'),
      host: root.querySelector('#map-host'),
      lang: Storage.mapLang() === 'en' ? 'en' : 'it',
      scale: 1, w: 0, h: 0, fit: true, pages: []
    };
    st.shadow = st.host.attachShadow({ mode: 'open' });
    placeMapView();

    root.querySelectorAll('[data-lang]').forEach(function (b) {
      b.addEventListener('click', function () { openMapLang(st, b.getAttribute('data-lang')); });
    });
    root.querySelectorAll('[data-page]').forEach(function (b) {
      b.addEventListener('click', function () { showMapPage(st, Number(b.getAttribute('data-page'))); });
    });
    root.querySelector('#map-zoom-in').addEventListener('click', function () { zoomMapAt(st, st.scale * MAP_STEP); });
    root.querySelector('#map-zoom-out').addEventListener('click', function () { zoomMapAt(st, st.scale / MAP_STEP); });
    root.querySelector('#map-zoom-fit').addEventListener('click', function () { zoomMapAt(st, mapFitScale(st)); });
    var ticking = false;
    st.vp.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; updateMapPage(st); });
    });
    wireMapGestures(st);
    openMapLang(st, st.lang);
  }

  function placeMapView() {
    if (mapView) mapView.root.style.top = Math.round(document.getElementById('topbar').getBoundingClientRect().bottom) + 'px';
  }

  function setMapStatus(st, text) {
    var el = st.root.querySelector('#map-status');
    el.textContent = text;
    el.hidden = !text;
  }

  function openMapLang(st, lang) {
    st.lang = lang;
    Storage.setMapLang(lang);
    st.root.querySelectorAll('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });
    st.root.querySelector('#map-pdf').href = MAP_FILES[lang].pdf;
    if (!st.w) setMapStatus(st, 'Caricamento della mappa…');
    // Se i font non arrivano la mappa si mostra lo stesso, con un font di ripiego.
    var fonts = loadMapFonts().catch(function () { return null; });
    Promise.all([loadMapHtml(lang), fonts]).then(function (res) {
      if (mapView !== st || st.lang !== lang) return;   // nel frattempo l'utente ha cambiato vista o lingua
      var first = !st.w;
      st.shadow.innerHTML = '<style>' + MAP_HOST_CSS + '</style>' + res[0];
      var map = st.shadow.querySelector('.cmap');
      st.pages = Array.prototype.slice.call(st.shadow.querySelectorAll('.page'));
      st.w = map.offsetWidth;
      st.h = map.offsetHeight;
      setMapStatus(st, '');
      // La prima volta la mappa entra in larghezza; cambiando lingua resta
      // dov'era, con lo stesso ingrandimento: le due versioni coincidono.
      if (first) {
        setMapScale(st, mapFitScale(st), { x: 0, y: 0 }, { x: 0, y: 0 });
        showMapHint(st);
      } else {
        applyMapScale(st);
      }
      updateMapPage(st);
    }).catch(function () {
      if (mapView !== st) return;
      setMapStatus(st, 'Non riesco a caricare la mappa. Se sei offline, aprila una volta con la connessione attiva: da quel momento resta disponibile anche senza rete.');
    });
  }

  function showMapHint(st) {
    var hint = st.root.querySelector('#map-hint');
    hint.textContent = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0
      ? 'Pizzica per ingrandire, trascina per spostarti'
      : 'Ctrl + rotella o + e − per ingrandire, trascina per spostarti';
    hint.classList.add('show');
  }

  /** Ingrandimento che fa entrare la mappa in larghezza. */
  function mapFitScale(st) {
    return Math.min(MAP_MAX_SCALE, st.vp.clientWidth / st.w);
  }

  /** Si riduce fino a vedere la mappa in larghezza o, su schermi larghi, un foglio intero. */
  function mapMinScale(st) {
    // Altezza di un foglio con il suo margine, in px non ingranditi.
    var sheet = st.pages.length ? st.pages[0].getBoundingClientRect().height / st.scale + 56 : st.h;
    return Math.min(mapFitScale(st), st.vp.clientHeight / sheet);
  }

  function applyMapScale(st) {
    st.host.style.transform = 'scale(' + st.scale + ')';
    st.canvas.style.width = Math.ceil(st.w * st.scale) + 'px';
    st.canvas.style.height = Math.ceil(st.h * st.scale) + 'px';
    st.root.querySelector('#map-zoom-in').disabled = st.scale >= MAP_MAX_SCALE - 0.001;
    st.root.querySelector('#map-zoom-out').disabled = st.scale <= mapMinScale(st) + 0.001;
  }

  /** Punto della mappa, in px non ingranditi, che sta sotto il punto `at` del riquadro. */
  function mapPoint(st, at) {
    return {
      x: (st.vp.scrollLeft + at.x - st.canvas.offsetLeft) / st.scale,
      y: (st.vp.scrollTop + at.y - st.canvas.offsetTop) / st.scale
    };
  }

  /** Cambia ingrandimento tenendo il punto `point` della mappa sotto il punto `at` del riquadro. */
  function setMapScale(st, scale, point, at) {
    st.scale = Math.max(mapMinScale(st), Math.min(MAP_MAX_SCALE, scale));
    st.fit = Math.abs(st.scale - mapFitScale(st)) < 0.002;
    applyMapScale(st);
    st.vp.scrollLeft = point.x * st.scale + st.canvas.offsetLeft - at.x;
    st.vp.scrollTop = point.y * st.scale + st.canvas.offsetTop - at.y;
  }

  /** Ingrandisce attorno al punto `at` del riquadro, al centro se manca. */
  function zoomMapAt(st, scale, at) {
    if (!st.w) return;
    at = at || { x: st.vp.clientWidth / 2, y: st.vp.clientHeight / 2 };
    setMapScale(st, scale, mapPoint(st, at), at);
  }

  /** Doppio tocco: da lontano si avvicina a grandezza naturale, da vicino torna in larghezza. */
  function toggleMapZoom(st, at) {
    zoomMapAt(st, st.scale < 0.95 ? 1 : mapFitScale(st), at);
  }

  function showMapPage(st, i) {
    var page = st.pages[i];
    if (!page) return;
    var top = page.getBoundingClientRect().top - st.host.getBoundingClientRect().top + st.canvas.offsetTop;
    st.vp.scrollTo({ top: Math.max(0, top - 12), behavior: 'smooth' });
  }

  /** Segna la pagina che occupa più spazio nel riquadro. */
  function updateMapPage(st) {
    if (!st.pages.length) return;
    var box = st.vp.getBoundingClientRect();
    var current = 0;
    var best = -1;
    st.pages.forEach(function (p, i) {
      var r = p.getBoundingClientRect();
      var seen = Math.min(r.bottom, box.bottom) - Math.max(r.top, box.top);
      if (seen > best) { best = seen; current = i; }
    });
    st.root.querySelectorAll('[data-page]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-page')) === current));
    });
  }

  function wireMapGestures(st) {
    var vp = st.vp;
    var pinch = null;
    var gesture = null;
    var touch = null;
    var lastTap = null;
    var drag = null;
    var local = function (x, y) {
      var r = vp.getBoundingClientRect();
      return { x: x - r.left, y: y - r.top };
    };
    var spread = function (t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); };
    var middle = function (t) { return local((t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2); };
    // I gesti mandano più eventi per fotogramma: si applica l'ultimo, una volta sola.
    var pending = null;
    var frame = 0;
    var flush = function () {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      if (!pending) return;
      var p = pending;
      pending = null;
      setMapScale(st, p.scale, p.point, p.at);
    };
    var schedule = function (scale, point, at) {
      pending = { scale: scale, point: point, at: at };
      if (!frame) frame = requestAnimationFrame(flush);
    };

    // Pizzico: il punto della mappa fra le dita resta fra le dita, anche se si spostano.
    vp.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        pinch = { d: spread(e.touches) || 1, s: st.scale, point: mapPoint(st, middle(e.touches)) };
        touch = null;
        lastTap = null;
      } else if (e.touches.length === 1 && !pinch) {
        touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, time: Date.now() };
      }
    }, { passive: true });
    vp.addEventListener('touchmove', function (e) {
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      schedule(pinch.s * spread(e.touches) / pinch.d, pinch.point, middle(e.touches));
    }, { passive: false });
    vp.addEventListener('touchend', function (e) {
      if (pinch) {
        if (e.touches.length < 2) {
          pinch = null;
          flush();
        }
        return;
      }
      if (!touch || e.touches.length || e.changedTouches.length !== 1) return;
      var t = e.changedTouches[0];
      var isTap = Date.now() - touch.time < 300 && Math.hypot(t.clientX - touch.x, t.clientY - touch.y) < 10;
      touch = null;
      if (!isTap) { lastTap = null; return; }
      if (lastTap && Date.now() - lastTap.time < 350 && Math.hypot(t.clientX - lastTap.x, t.clientY - lastTap.y) < 30) {
        e.preventDefault();
        lastTap = null;
        toggleMapZoom(st, local(t.clientX, t.clientY));
      } else {
        lastTap = { x: t.clientX, y: t.clientY, time: Date.now() };
      }
    }, { passive: false });

    // Safari: il pizzico arriva anche come gesture, e sul trackpad del Mac solo così.
    vp.addEventListener('gesturestart', function (e) {
      e.preventDefault();
      var at = local(e.clientX, e.clientY);
      gesture = { s: st.scale, point: mapPoint(st, at), at: at };
    });
    vp.addEventListener('gesturechange', function (e) {
      e.preventDefault();
      if (!pinch && gesture) schedule(gesture.s * e.scale, gesture.point, gesture.at);
    });
    vp.addEventListener('gestureend', function (e) {
      e.preventDefault();
      gesture = null;
      flush();
    });

    // Ctrl + rotella, e il pizzico sul trackpad in Chrome e Firefox.
    vp.addEventListener('wheel', function (e) {
      if (!e.ctrlKey) return;
      e.preventDefault();
      zoomMapAt(st, st.scale * Math.exp(-e.deltaY * 0.01), local(e.clientX, e.clientY));
    }, { passive: false });

    // Con il mouse si trascina la mappa; il doppio clic fa come il doppio tocco.
    vp.addEventListener('mousedown', function (e) { if (e.button === 0) e.preventDefault(); });
    vp.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, l: vp.scrollLeft, t: vp.scrollTop, moving: false };
    });
    vp.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x;
      var dy = e.clientY - drag.y;
      if (!drag.moving) {
        if (Math.hypot(dx, dy) < 4) return;
        drag.moving = true;
        vp.classList.add('dragging');
        vp.setPointerCapture(e.pointerId);
      }
      vp.scrollLeft = drag.l - dx;
      vp.scrollTop = drag.t - dy;
    });
    var endDrag = function () {
      drag = null;
      vp.classList.remove('dragging');
    };
    vp.addEventListener('pointerup', endDrag);
    vp.addEventListener('pointercancel', endDrag);
    vp.addEventListener('dblclick', function (e) { toggleMapZoom(st, local(e.clientX, e.clientY)); });
  }

  window.addEventListener('resize', function () {
    var st = mapView;
    if (!st || !st.root.isConnected) return;
    placeMapView();
    if (!st.w) return;
    // In larghezza resta in larghezza; altrimenti l'ingrandimento si adatta ai nuovi limiti.
    if (st.fit) setMapScale(st, mapFitScale(st), mapPoint(st, { x: 0, y: 0 }), { x: 0, y: 0 });
    else zoomMapAt(st, st.scale);
  });

  // + e − ingrandiscono, 0 torna alla larghezza dello schermo.
  document.addEventListener('keydown', function (e) {
    var st = mapView;
    if (!st || !st.root.isConnected || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '+' || e.key === '=') zoomMapAt(st, st.scale * MAP_STEP);
    else if (e.key === '-') zoomMapAt(st, st.scale / MAP_STEP);
    else if (e.key === '0') zoomMapAt(st, mapFitScale(st));
    else return;
    e.preventDefault();
  });

  // ------------------------------------------------------------- riassunti

  /**
   * I riassunti arrivano già impaginati da docs/summaries/src/build-app.js: una
   * pagina HTML per lingua in data/summaries, con gli stessi testi dei documenti
   * Word e, in testa, il capitolo "Punti deboli". Qui si mostrano un capitolo
   * alla volta, con l'indice, la lingua e il documento Word sempre a portata.
   */
  var SUM_FILES = {
    it: { html: 'data/summaries/it.html', docx: 'docs/summaries/ECBA%20-%20Riassunti%20di%20studio.docx' },
    en: { html: 'data/summaries/en.html', docx: 'docs/summaries/ECBA%20-%20Study%20Summaries.docx' }
  };
  var sumChapters = {};   // capitoli già scaricati, per lingua
  var sumView = null;     // stato della vista aperta

  function loadSummaries(lang) {
    if (sumChapters[lang]) return Promise.resolve(sumChapters[lang]);
    return fetch(SUM_FILES[lang].html).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.text();
    }).then(function (html) {
      var box = document.createElement('div');
      box.innerHTML = html;
      var list = Array.prototype.slice.call(box.querySelectorAll('.sum-chapter'));
      if (!list.length) throw new Error('nessun capitolo');
      sumChapters[lang] = list;
      return list;
    });
  }

  /** Apre i riassunti sull'indice, oppure su un capitolo ("review" sono i punti deboli). */
  function showSummaries(chapter) {
    render(tpl('summaries'), chapter === 'review' ? 'Punti deboli' : 'Riassunti', true);
    var root = view.querySelector('.sum-view');
    var st = sumView = {
      root: root,
      body: root.querySelector('#sum-body'),
      lang: Storage.summaryLang() === 'en' ? 'en' : 'it',
      chapter: chapter,
      chapters: null
    };
    placeSummaryToolbar();
    root.querySelectorAll('[data-lang]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('data-lang') !== st.lang) openSummaryLang(st, b.getAttribute('data-lang'));
      });
    });
    root.querySelector('#sum-index').addEventListener('click', function () { showSummaryChapter(st, null); });
    // Indice, link «approfondisci» e pulsanti in fondo al capitolo portano tutti a un capitolo.
    st.body.addEventListener('click', function (e) {
      var link = e.target.closest('[data-goto]');
      if (!link) return;
      e.preventDefault();
      showSummaryChapter(st, link.getAttribute('data-goto'));
    });
    openSummaryLang(st, st.lang);
  }

  /** La barra con lingua e indice resta visibile sotto quella dell'app mentre si legge. */
  function placeSummaryToolbar() {
    if (!sumView) return;
    sumView.root.querySelector('#sum-toolbar').style.top =
      Math.round(document.getElementById('topbar').getBoundingClientRect().height) + 'px';
  }

  function setSummaryStatus(st, text) {
    var el = st.root.querySelector('#sum-status');
    el.textContent = text;
    el.hidden = !text;
  }

  function openSummaryLang(st, lang) {
    // Le due lingue hanno gli stessi blocchi: cambiando lingua si resta più o
    // meno nello stesso punto del capitolo.
    var room = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = room > 0 ? window.scrollY / room : 0;
    st.lang = lang;
    Storage.setSummaryLang(lang);
    st.root.querySelectorAll('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });
    st.root.querySelector('#sum-docx').href = SUM_FILES[lang].docx;
    if (!st.chapters) setSummaryStatus(st, 'Caricamento dei riassunti…');
    loadSummaries(lang).then(function (list) {
      if (sumView !== st || st.lang !== lang) return;   // nel frattempo l'utente ha cambiato vista o lingua
      st.chapters = list;
      setSummaryStatus(st, '');
      paintSummary(st);
      window.scrollTo(0, Math.round(ratio * Math.max(0, document.documentElement.scrollHeight - window.innerHeight)));
    }).catch(function () {
      if (sumView !== st || st.lang !== lang) return;
      setSummaryStatus(st, 'Non riesco a caricare i riassunti. Controlla la connessione e riprova.');
    });
  }

  function showSummaryChapter(st, id) {
    st.chapter = id;
    paintSummary(st);
    window.scrollTo(0, 0);
  }

  function paintSummary(st) {
    if (!st.chapters) return;
    var list = st.chapters;
    var at = -1;
    list.forEach(function (ch, i) { if (ch.getAttribute('data-chapter') === st.chapter) at = i; });
    if (at === -1) st.chapter = null;
    st.root.querySelector('#sum-index').hidden = at === -1;
    topbarTitle.textContent = st.chapter === 'review' ? 'Punti deboli' : 'Riassunti';
    st.body.innerHTML = '';
    if (at === -1) {
      st.body.appendChild(summaryIndex(list));
      return;
    }
    st.body.appendChild(list[at].cloneNode(true));
    st.body.appendChild(summaryPager(list[at - 1], list[at + 1]));
  }

  function summaryIndex(list) {
    var nav = document.createElement('nav');
    nav.className = 'sum-index';
    nav.setAttribute('aria-label', 'Capitoli');
    list.forEach(function (ch) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sum-entry' + (ch.getAttribute('data-chapter') === 'review' ? ' highlight' : '');
      b.setAttribute('data-goto', ch.getAttribute('data-chapter'));
      var title = document.createElement('strong');
      title.textContent = ch.getAttribute('data-label');
      b.appendChild(title);
      if (ch.getAttribute('data-meta')) {
        var meta = document.createElement('span');
        meta.className = 'muted small';
        meta.textContent = ch.getAttribute('data-meta');
        b.appendChild(meta);
      }
      nav.appendChild(b);
    });
    return nav;
  }

  function summaryPager(prev, next) {
    var nav = document.createElement('nav');
    nav.className = 'sum-pager';
    nav.setAttribute('aria-label', 'Altri capitoli');
    function link(ch, text, cls) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ghost ' + cls;
      b.setAttribute('data-goto', ch ? ch.getAttribute('data-chapter') : 'index');
      b.textContent = text;
      return b;
    }
    if (prev) nav.appendChild(link(prev, '← ' + prev.getAttribute('data-label'), 'sum-prev'));
    nav.appendChild(link(null, 'Indice', 'sum-to-index'));
    if (next) nav.appendChild(link(next, next.getAttribute('data-label') + ' →', 'sum-next'));
    return nav;
  }

  window.addEventListener('resize', placeSummaryToolbar);

  // ------------------------------------------------------------ navigazione

  btnBack.addEventListener('click', function () {
    if (session && !session.finished && !reviewMode) {
      if (!confirm('Uscire dalla sessione? I progressi restano salvati e potrai riprenderla.')) return;
    }
    if (reviewMode) { reviewMode = false; return showResults(lastResult); }
    showHome();
  });

  // Scorciatoie da tastiera: 1-4 oppure A-D scelgono l'opzione, le frecce
  // navigano, F segnala. Numero e lettera sono quelli mostrati a schermo: le
  // opzioni sono rimescolate a ogni sessione, quindi la prima visibile non è
  // la prima del pool.
  document.addEventListener('keydown', function (e) {
    if (!session || !view.querySelector('.quiz')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return;

    var key = (e.key || '').toLowerCase();
    var shown = Engine.displayOptions(session, currentQuestion());
    var position = '1234'.indexOf(key);
    if (position === -1) position = 'abcd'.indexOf(key);
    if (key.length !== 1) position = -1;

    if (position !== -1 && position < shown.length) {
      choose(shown[position].optionId);
    } else if (key === 'arrowright') {
      move(1);
    } else if (key === 'arrowleft') {
      move(-1);
    } else if (key === 'f' && !reviewMode) {
      toggleFlag();
    }
  });

  // ---------------------------------------------------------------- avvio

  Storage.pruneMissed(function (id) { return !!questionById(id); });

  // --------------------------------------------------------- service worker

  // Quando una nuova versione del service worker prende il controllo, la pagina
  // si ricarica e mostra subito l'app aggiornata, invece di aspettare la
  // riapertura successiva. Mai a sessione in corso: in quel caso si ricarica
  // al ritorno alla home.
  var reloadOnHome = false;
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    var controlled = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      // La prima installazione non è un aggiornamento: la pagina è già quella giusta.
      if (!controlled) { controlled = true; return; }
      if (session && !session.finished) { reloadOnHome = true; return; }
      location.reload();
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline non disponibile */ });
    });
  }

  showHome();
})();
