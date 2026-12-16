/**
 * Capitolo "Punti deboli": il ripasso dei sei temi in cui sono caduti gli
 * errori della prima simulazione ufficiale. Esiste solo nell'app, dove
 * build-app.js lo mette in testa ai riassunti; nei documenti Word non entra.
 *
 * Usa gli stessi blocchi dei riassunti, più `see`: i capitoli dei riassunti
 * dove approfondire, indicati con il loro id. La versione inglese è
 * review-en.js, con la stessa struttura di blocchi.
 *
 * I contenuti vengono dalle risposte e dalle spiegazioni della simulazione e
 * dai testi IIBA; il testo delle domande ufficiali non va riportato.
 */
module.exports = {
  id: 'review',
  title: 'Punti deboli',
  meta: 'Ripasso mirato · i sei temi degli errori della prima simulazione ufficiale',
  seeLabel: 'Approfondisci:',
  blocks: [
    { t: 'p', v: 'Nella prima simulazione ufficiale 18 risposte su 50 erano sbagliate, e tutte rientrano in sei temi. Per ciascuno trovi la distinzione da avere chiara e il capitolo dei riassunti dove approfondirla. La simulazione d\'esame dell\'app esercita gli stessi temi.' },

    { t: 'h3', v: '1 · Riconoscere il task dallo scopo' },
    { t: 'p', v: 'Sei errori: lo scenario descrive un\'attività e chiede quale task stai svolgendo. Il task si riconosce dal suo scopo, non dalle parole dello scenario.' },
    { t: 'table', head: ['Task', 'Lo riconosci quando…'], widths: [3400, 5600], rows: [
      ['Plan Business Analysis Governance', 'decidi COME si prendono le decisioni: revisioni, change control, approvazioni, prioritizzazione.'],
      ['Plan Business Analysis Approach', 'scegli metodo, attività, task e deliverable del lavoro di analisi.'],
      ['Plan Business Analysis Information Management', 'decidi dove si conservano le informazioni, chi vi accede e con quale dettaglio. Con stakeholder sparsi sul territorio serve un repository con accesso condiviso.'],
      ['Communicate Business Analysis Information', 'fai arrivare le informazioni, report di stato compresi, nel formato e nel livello di dettaglio adatti a ciascuno, per una comprensione condivisa.'],
      ['Manage Stakeholder Collaboration', 'curi il coinvolgimento e l\'impegno degli stakeholder verso un obiettivo comune.'],
      ['Trace Requirements and Designs', 'allinei requisiti e design fra i livelli, valuti l\'impatto di una modifica, cerchi lacune e incoerenze.'],
      ['Maintain Requirements and Designs', 'tieni requisiti e design accurati e riutilizzabili oltre l\'iniziativa.'],
      ['Assess Requirement and Design Changes', 'valuti le implicazioni di una modifica proposta, prima che si decida.']
    ]},
    { t: 'key', v: 'Nella simulazione ufficiale i task hanno i nomi del Business Analysis Standard, come Trace Requirements and Designs e Assess Requirement and Design Changes. Nel BABOK v3 si chiamano Trace Requirements e Assess Requirements Changes: riconoscili dal verbo.' },
    { t: 'trap', v: 'Il BACCM nel ciclo di vita dei requisiti: Value è mantenere i requisiti per riusarli oltre l\'iniziativa corrente. Tracciare requisiti e design verso i componenti della soluzione è Solution; gestire come si valutano le modifiche proposte è Change.' },
    { t: 'see', v: [4, 7, 8] },

    { t: 'h3', v: '2 · KPI e indicatori' },
    { t: 'ul', v: [
      'Un KPI misura il progresso verso un goal o un objective strategico. Contare gli output prodotti rientra nella definizione di indicatore, ma non ne fa un KPI.',
      'Dopo l\'implementazione, metriche e KPI servono a capire se la soluzione porta gli outcome di business desiderati. I dati raccolti prima, come i reclami già registrati, non possono dirlo.',
      'Per sostenere che un prodotto ha avuto successo serve un indicatore che guardi al cliente, come la soddisfazione o le valutazioni positive. Il tempo di evasione degli ordini è un indicatore operativo, di processo.'
    ]},
    { t: 'see', v: [8, 'A'] },

    { t: 'h3', v: '3 · Il BACCM negli scenari' },
    { t: 'p', v: 'Due errori: nello scenario va riconosciuto il concetto del BACCM, e fra le risposte va scelta quella che copre i concetti.' },
    { t: 'table', head: ['Concetto', 'Nello scenario è…'], widths: [2200, 6800], rows: [
      ['Solution', 'ciò che proponi o realizzi: un sistema, una funzione, un processo nuovo.'],
      ['Context', 'le circostanze che influenzano il cambiamento e ne sono influenzate: un audit, una legge, il mercato, la cultura.'],
      ['Need', 'il problema o l\'opportunità da affrontare.'],
      ['Change', 'la trasformazione in risposta al bisogno.'],
      ['Stakeholder', 'chi ha una relazione con il cambiamento, il bisogno o la soluzione.'],
      ['Value', 'il valore, l\'importanza o l\'utilità di qualcosa per uno stakeholder, in un contesto.']
    ]},
    { t: 'key', v: 'Se la domanda chiede come massimizzare il valore, scegli la risposta che nomina i concetti del BACCM: bisogni degli stakeholder, contesto, ambiente di business. Un\'opzione solo tecnica, per quanto sensata, non li copre.' },
    { t: 'see', v: [1] },

    { t: 'h3', v: '4 · Approcci, requisiti e design' },
    { t: 'ul', v: [
      'Adaptive: poca documentazione formale, collaborazione continua con gli stakeholder, requisiti incrementali e prioritizzati. Predictive: documentazione formale e scope definito prima di consegnare valore.',
      'Requisiti e design si sviluppano in parallelo e in modo iterativo, e ciascuno influenza l\'altro. In sequenza, con i requisiti chiusi prima del design, lo scambio nei due sensi si perde.'
    ]},
    { t: 'see', v: [3] },

    { t: 'h3', v: '5 · Mindset e modelli di erogazione' },
    { t: 'ul', v: [
      'Scegliere fra un approccio predittivo e uno adattivo secondo la situazione è «deciding how to approach the work», una delle sei pratiche deliberate del mindset. Adaptability, invece, è adeguare il proprio stile di comportamento.',
      'Center of Excellence: un\'unità specializzata che standardizza le pratiche fondazionali e poi le diffonde nell\'organizzazione. Community of Practice: uno spazio collaborativo di condivisione, non una gerarchia di esperti, che in un\'organizzazione piatta non funzionerebbe.'
    ]},
    { t: 'see', v: [2, 3] },

    { t: 'h3', v: '6 · I dettagli delle tecniche' },
    { t: 'table', head: ['Tecnica', 'Il dettaglio da ricordare'], widths: [2800, 6200], rows: [
      ['10.40 Root Cause Analysis', 'Quattro attività: problem statement definition, data collection, cause identification, action identification. È l\'ultima a prevenire o ridurre la ricomparsa del problema.'],
      ['10.48 User Stories', 'Servono a consegnare valore in piccoli incrementi, non a conservare conoscenza nel tempo. Per non perdere il quadro d\'insieme si affiancano artefatti visivi.'],
      ['10.10 Collaborative Games', 'Esplorano conoscenze in modi che non emergerebbero nelle normali interazioni. Tutti i partecipanti hanno qualcosa da dare, e farlo emergere è il compito del facilitatore: non si tratta di premiare chi partecipa di più.']
    ]},
    { t: 'see', v: ['A'] },

    { t: 'h3', v: 'Il metodo per gli scenari' },
    { t: 'p', v: 'Per ogni scenario, prima capisci che cosa ti chiedono: un task, un concetto o un\'azione. Poi scarta le risposte giuste in generale ma estranee alla situazione: con BEST, MOST e FIRST vince l\'opzione che risolve proprio quel caso.' }
  ]
};
