# Mappa concettuale ECBA

Due pagine A3 orizzontali con tutti i nomi da conoscere e le relazioni fra loro.
Esistono in **due versioni con lo stesso contenuto**:

| File | Lingua | Pagine |
|---|---|---|
| `ECBA - Mappa concettuale.pdf` | italiano | 2 |
| `ECBA - Concept Map.pdf` | inglese | 2 |

**Pagina 1 — concetti, mindset, competenze e tecniche.**
- La business analysis e le sue 9 funzioni critiche.
- I sei concetti del BACCM, con le definizioni ufficiali e le relazioni fra loro.
- I 9 valori condivisi e i 7 principi.
- Il mindset, con le frecce verso i sei fronti su cui si sviluppa.
- Le 5 competenze fondazionali, collegate alle 29 underlying competencies.
- Le 5 tecniche fondazionali, collegate alle 20 tecniche valutate.
- Approcci, considerazioni organizzative e modi di erogare la business analysis.
- Requisiti e design, con le quattro classi di requisiti.

**Pagina 2 — domini d'esame e BABOK Guide.**
- I nove domini con le 36 activity statement e i rimandi di studio del Syllabus
  Map, colorati per knowledge area.
- Le 6 knowledge area con i 30 task. Accanto a ogni task ci sono le activity
  statement che lo citano.
- Gli elenchi collegati ai task: ruoli di stakeholder, tipi di elicitation, fattori
  di prioritizzazione, caratteristiche di qualità, misure e caratteristiche di un
  buon indicatore.

Sulla mappa ci sono solo le relazioni descritte nei testi IIBA e riprese nei
riassunti. I termini IIBA restano in inglese in entrambe le versioni, come
all'esame.

La stessa mappa si apre anche nell'app, dalla scheda **Mappa concettuale** della
home: in italiano o in inglese, con lo zoom e anche offline.

## Rigenerare la mappa

La mappa legge nomi e definizioni dalle tabelle dei riassunti
(`docs/summaries/src/content-N.js` e `content-N-en.js`) e da `data/blueprint.js`.
Va quindi rigenerata dopo ogni modifica ai riassunti:

```bash
node docs/concept-map/src/build.js                    # le due lingue
node docs/concept-map/src/build.js --png /tmp/mappa   # anche un PNG per pagina
```

Lo script scrive i due PDF qui e la versione per l'app in `data/concept-map/`
(`it.html`, `en.html` e `fonts.css`). Serve Playwright con Chromium.

Prima di scrivere lo script controlla l'impaginazione e cerca:
- riquadri sovrapposti;
- etichette che coprono testo o altre frecce;
- frecce che passano sotto un riquadro;
- testo tagliato o fuori dal foglio.

Se trova un problema si ferma e lo elenca. Con `--force` scrive comunque i file,
così si vede il risultato mentre si corregge.

Lo script si ferma anche:
- se una tabella dei riassunti cambia posizione o intestazione, invece di produrre
  una mappa sbagliata;
- se la mappa contiene un carattere che i font non coprono.

## La mappa nell'app

L'app mostra la pagina impaginata da `build.js` così com'è, con le posizioni
congelate. Perché il testo vada a capo negli stessi punti su ogni dispositivo
servono due accorgimenti.

**Gli stessi font ovunque.** PDF e app usano i file WOFF2 di
`data/concept-map/fonts/`, non il font installato sul sistema. Sono sottoinsiemi di
Inter (licenza SIL OFL, in `LICENSE.txt`) e si rigenerano solo se servono
caratteri nuovi:

```bash
pip install fonttools brotli
python3 docs/concept-map/src/subset-fonts.py
```

**Lo zoom 1,25.** Sotto i 10 px Chromium su Linux restringe la larghezza dei
caratteri di qualche decimo di punto percentuale. Safari e Chrome sui telefoni
usano invece la larghezza esatta. Con le pagine impaginate a zoom 1,25 anche il
testo più piccolo supera i 10 px e le misure coincidono; il PDF si stampa in scala
0,8, quindi non cambia.

`build.js` salva l'altezza di ogni riquadro (`data-h`). `tests/e2e.js` apre la mappa
nell'app e controlla che le altezze siano le stesse, cioè che nessuna riga vada a
capo in un punto diverso. `tests/validate-data.js` controlla invece due cose:
- che le due versioni citino tutte le competenze, le tecniche e i domini del
  blueprint;
- che il service worker metta in cache ogni file necessario.

Se aggiungi un file in `data/concept-map/`, aggiungilo anche alla lista di `sw.js` e
cambia il nome della cache.

## Come è organizzato il sorgente

```
src/content.js         legge i contenuti dai riassunti e dal blueprint; etichette della mappa nelle due lingue
src/build.js           impagina le due pagine, traccia le frecce, controlla, stampa i PDF ed esporta per l'app
src/subset-fonts.py    ricava da Inter i font WOFF2 usati da PDF e app
```

I riquadri hanno una posizione orizzontale fissa. In verticale si impilano uno sotto
l'altro, perché le altezze cambiano da una lingua all'altra. Le frecce vengono
tracciate nel browser a partire dai bordi reali dei riquadri.
