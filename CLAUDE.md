# Note per Claude Code

## Documenti di studio: sempre in doppia versione

I riassunti di studio in `docs/summaries/` esistono in **italiano e inglese**.
Ogni modifica al contenuto va applicata a entrambe le lingue e i due file Word
vanno rigenerati insieme:

```bash
cd docs/summaries/src
node build-docx.js "../ECBA - Riassunti di studio.docx" it
node build-docx.js "../ECBA - Study Summaries.docx" en
```

Il contenuto italiano sta in `content-N.js`, quello inglese in `content-N-en.js`,
con la stessa struttura di blocchi. Le stringhe fisse (copertina, etichette dei
riquadri, introduzione) stanno in `ui-strings.js`, una voce per lingua.

Gli stessi testi sono nell'app (sezione Riassunti di studio), generati in
`data/summaries/` da uno script che scrive entrambe le lingue; va lanciato dopo
ogni modifica ai riassunti, e il validatore controlla che non sia rimasto indietro:

```bash
node docs/summaries/src/build-app.js
```

In testa ai riassunti dell'app c'è il capitolo "Punti deboli" (`review.js` e
`review-en.js`), il ripasso dei temi sbagliati nella prima simulazione ufficiale:
esiste solo nell'app, non nei Word, e segue le stesse regole delle spiegazioni.

Vincolo di lunghezza: massimo 5 pagine per sezione d'esame, meno dove il
materiale non giustifica di più.

La mappa concettuale legge nomi e definizioni dalle tabelle dei riassunti e da
`data/blueprint.js`. Ne esistono due versioni, italiano e inglese, in due formati:
- i PDF in `docs/concept-map/`;
- la versione per l'app in `data/concept-map/`.

Dopo una modifica ai riassunti va rigenerata insieme ai Word; lo script scrive
entrambi i formati:

```bash
node docs/concept-map/src/build.js
```

Lo script si ferma se trova problemi di impaginazione, oppure se una tabella dei
riassunti ha cambiato posizione o intestazione. Le etichette proprie della mappa,
come i titoli e i nomi delle relazioni, stanno in `docs/concept-map/src/content.js`,
una voce per lingua. Sulla mappa vanno solo relazioni descritte nei testi IIBA.

PDF e app usano gli stessi font di `data/concept-map/fonts/`, mai quello di sistema.
Se in `data/concept-map/` cambia l'elenco dei file, va aggiornato anche quello di
`sw.js` e va cambiato il nome della cache; il validatore controlla l'elenco.

## Pool di domande

La simulazione d'esame pesca solo da `data/exam-questions.js`, scritto sul modello di una
simulazione ufficiale IIBA: scenari in seconda persona, opzioni brevi, BEST/MOST/FIRST in
maiuscolo, task con i nomi del Business Analysis Standard ("Trace Requirements and
Designs"). L'esercizio per dominio usa `data/questions.js`, le sezioni su tecniche e
competenze `data/topics.js`. Una richiesta che riguarda solo la simulazione non tocca gli
altri pool, e viceversa. Le domande sono originali: il testo di simulazioni ufficiali non
va copiato, perché l'app è pubblica.

Se cambia l'elenco dei file in `data/summaries/`, vale lo stesso che per la mappa:
va aggiornato `sw.js` con il nome della cache.

Il service worker serve prima dalla rete e usa la cache solo offline o se la rete non
risponde entro pochi secondi; quando una nuova versione prende il controllo, l'app si
ricarica da sola fuori dalle sessioni in corso. Se cambia l'elenco `ASSETS` di `sw.js`,
va cambiato anche il nome della cache.

## Lingua

L'interfaccia dell'app e le spiegazioni delle domande sono in italiano; il testo
delle domande e la terminologia IIBA restano in inglese, come all'esame.

## Verifica

L'app si prova con un web server locale (il service worker non funziona da
`file://`) e i test end-to-end girano su Chromium via Playwright. Il calcolo del
punteggio va verificato completando esami interi, non rispondendo a poche
domande. I due controlli da lanciare dopo ogni modifica:

```bash
node tests/validate-data.js   # dati e motore, nessuna dipendenza
node tests/e2e.js             # l'app nel browser, serve da sé la cartella via HTTP
```

Le spiegazioni non devono dire che cosa l'esame chieda "spesso": IIBA non pubblica
il question bank, e le uniche evidenze sono le dieci sample question. Nei distrattori
nuovi va curata anche la lunghezza: la risposta giusta non deve riconoscersi perché
è la più lunga (il validatore lo controlla).

Gli strumenti disponibili cambiano da un ambiente all'altro. Dove LibreOffice
funziona, `soffice --headless --convert-to pdf` permette di contare le pagine dei
riassunti; dove non apre i `.docx`, conviene leggere direttamente `word/document.xml`.
