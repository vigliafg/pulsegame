# Pulse

_Repository: [`pulsegame`](https://github.com/vigliafg/pulsegame)._

Un puzzle numerico giornaliero. **Non indovini un numero: lo costruisci, un passo alla volta.**

Ogni giorno una cifra di partenza e un ritmo nascosto di sei passi. Le cifre sono sette:
la prima è data, le altre sei seguono il ritmo. Dopo ogni tentativo il gioco dice solo
quante cifre hai azzeccato.

## Regole

- Si parte da una cifra mostrata dal gioco (es. `9`).
- Ogni cifra successiva può essere **una in meno**, **la stessa**, **una in più**.
- Le cifre sono un anello: dal `9` il passo "uno in più" porta allo `0`.
- Dopo ogni tentativo: **"3 su 6"**, cioè quante delle sei cifre scritte coincidono.
- Si vince a **6 su 6** entro **7 tentativi**.

I comandi sono tre tasti in colonna, a destra del tabellone: in alto la cifra più alta, in
centro la stessa, in basso la più bassa. Non si può digitare un salto, non si può inviare
una riga incompleta, non esiste nessuno stato d'errore.

## Numeri del gioco

| | |
|---|---|
| Passi nascosti | 6 |
| Cifre da scrivere | 7 |
| Ritmi possibili | 3⁶ = **729** |
| Giorni senza ripetizioni | **729** (circa 2 anni) |
| Tentativi | 7 |
| Sonde minime teoriche | ~4 |

Il ritmo del giorno non è un sorteggio: è una **permutazione**

```
indice = (giorno × 311) mod 729
```

letto in base 3 come sei passi. Ogni ritmo compare esattamente una volta per ciclo, poi
il ciclo riparte nello stesso ordine. Un sorteggio casuale avrebbe prodotto la prima
ripetizione dopo poche settimane.

## Comandi

```bash
npm install
npm run dev        # sviluppo
npm run test       # test del motore
npm run typecheck  # TypeScript
npm run build      # produce dist/
npm run preview    # anteprima del build
```

## Modalità prova

Serve a provare le regole, non a giocare la giornata. Si attiva in due modi:

- automaticamente con `npm run dev`;
- su un sito pubblicato, aggiungendo `?prova` (o `?test`) all'indirizzo.

In questa modalità:

- il puzzle **non** è quello del giorno, ma uno a caso;
- il tasto **↻** in alto (o il tasto `n` della tastiera) genera subito un nuovo
  ritmo, diverso dal precedente;
- niente viene salvato: né la partita né le statistiche, e la scheda finale
  non mostra i dati.

Il meccanismo sfrutta il fatto che `puzzleForDay(n)` è pura: qualsiasi intero
produce un puzzle valido, quindi un seed casuale basta a generare un numero
nuovo senza toccare il calendario.

## Ripartire da capo

Aggiungi `?nuova` all'indirizzo (es. `http://localhost:4173/?nuova`) per azzerare la
partita di oggi. Storico e statistiche restano intatti.

## Struttura

```
src/
├─ engine/
│  ├─ moves.ts        le tre mosse, l'anello 0-9
│  ├─ puzzle.ts       giorno → ritmo → bersaglio, punteggio
│  ├─ game.ts         stato della partita come funzioni pure
│  ├─ comments.ts     i commenti dopo ogni tentativo
│  └─ *.test.ts       test
├─ ui/                Dial, Board, Keypad, Result
├─ storage.ts         salvataggio locale e statistiche
├─ App.tsx
└─ styles.css
```

Il motore non conosce il DOM: `submit(game)` restituisce una nuova partita e nient'altro.
È il motivo per cui i test girano in millisecondi senza browser.

## Pubblicazione su Cloudflare Pages (collegamento manuale al repository)

Il sito è **completamente statico**: nessun server, nessuna funzione, nessuna variabile
d'ambiente, nessun database. Cloudflare Pages serve `dist/` e basta.

1. Crea il repository su GitHub e carica questo progetto.

   ```bash
   git init -b main
   git add .
   git commit -m "Pulse: primo rilascio"
   git remote add origin git@github.com:vigliafg/pulsegame.git
   git push -u origin main
   ```

2. Nella dashboard Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**.
3. Scegli il repository e compila:

   | Campo | Valore |
   |---|---|
   | Framework preset | Vite |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Node version | 22 (da `.nvmrc`) |

4. **Save and Deploy**. Il gioco è online su `https://<progetto>.pages.dev`.

Ogni `git push` su `main` ripubblica da solo. Il piano gratuito è più che sufficiente:
non ci sono chiamate di rete a runtime, quindi nessuna richiesta a Cloudflare oltre a
quella della pagina.

### Deploy diretto, senza Pages

```bash
npm run build
npx wrangler deploy
```

`wrangler.toml` pubblica `dist/` come asset statici su Workers, con il nome `pulse`.
Senza aver fatto login, `npx wrangler deploy --temporary` crea un account usa-e-getta e
un link che scade dopo poche ore: comodo per far provare il gioco, non per durare.

## Scelte di progetto

**Perché il feedback è insieme un numero e tre colori.** "4 su 6" si legge a ogni età e con
ogni scolarità. In più ogni cifra riceve un segnale, come in Wordle:

| Segnale | Significato |
|---|---|
| verde, barretta piena | la cifra è quella giusta, al posto giusto |
| ambra, barretta tratteggiata | la cifra c'è, ma da un'altra parte — più è lontana dal posto giusto, più l'ambra sbiadisce |
| grigio, spenta | la cifra non compare nel numero |

Il tratteggio e la barretta piena distinguono i due casi anche a chi non percepisce il
colore. Le ripetizioni si contano una volta sola, come in Wordle: prima si assegnano i
verdi, poi gli ambra consumano le copie rimaste.

L'intensità dell'ambra misura la distanza: se il `9` del tentativo sta in seconda e nel
numero il `9` è in quinta, l'ambra è più smorta che se fosse in terza. La distanza è quella
dalla copia più vicina, e le copie si assegnano dalla coppia più vicina alla più lontana,
così due cifre uguali nel tentativo non si contendono lo stesso posto. Lo sbiadire ha un
pavimento: l'ambra più smorta resta ambra, e la barretta tratteggiata non sparisce mai,
altrimenti "c'è ma lontano" diventerebbe indistinguibile da "non c'è".

L'ambra sta al posto del rosso per un motivo: in ogni gioco il rosso significa *sbagliato*,
e qui indica invece "quasi". Se preferisci comunque il rosso, si cambia una riga in
`styles.css` (`--near` e `--near-ink`).

Evidenziare le posizioni costa poco, ed è stato misurato: le cifre sono incatenate, quindi
sbagliare un passo corrompe anche tutti quelli dopo, e sapere *quali* cifre sono giuste
sposta il caso peggiore di un giocatore sistematico da 6 a 5 tentativi su 7. Non esiste il
giallo (cifra presente ma fuori posto) perché in una sequenza incatenata non avrebbe
significato.

**Perché le cifre azzeccate commentano.** Dopo ogni invio, ogni cifra indovinata fa
comparire una parolina che si spegne da sola ("ok", "bene", "già"): è un battito, non un
pannello, e il riscontro resta leggibile anche senza guardarlo. Su due corsie alternate,
perché le paroline sono più larghe delle caselle e altrimenti si sovrappongono.

**Perché la regola sta sullo schermo.** "Parti da 9 · ogni cifra −1 = +1 · sei passi" è
scritto sotto la testata, e il punto di domanda apre la spiegazione illustrata con un
esempio: la prima volta da sola, poi solo se la si chiede.

**Perché tre tasti, e perché in colonna.** Il vincolo del gioco è l'interfaccia, non una
regola scritta: nessun salto è digitabile, quindi non serve spiegare niente e non esiste
nessun errore da correggere. La colonna mette in alto la cifra più alta e in basso la più
bassa: la disposizione *è* la spiegazione, e il pollice trova il tasto senza leggere. Dal
`9` il tasto "+1" è lo `0`, e si impara premendo.

**Perché la cifra di partenza è fissa.** Con la partenza libera, `1 2 3 3 2` e `5 6 7 7 6`
sono la stessa ipotesi e danno lo stesso punteggio: chi gioca crede di aver sbagliato
quando ha ragione. La partenza fissa rende ogni riga un'ipotesi diversa.

**Perché niente catalogo.** Un elenco fisso di ritmi rende il gioco accessibile ma finito:
con venti ritmi, dopo venti giorni si gioca a memoria. Lo spazio aperto di 729 ritmi è
comprensibile senza essere enumerabile, come le parole di Wordle.

**Perché 729 e non 81.** Il canale di feedback cresce con la lunghezza: con sette cifre il
conteggio va da 0 a 6, cioè sette esiti invece di cinque. Allungare la sequenza allarga lo
spazio dei puzzle senza far esplodere i tentativi necessari, che restano intorno a quattro.

## Accessibilità

- Nessuna informazione affidata al solo colore.
- Tastiera fisica: cifre, `Backspace` per cancellare, `Invio` per inviare.
- Etichette per screen reader su tasti, righe e punteggi; il commento è in `aria-live`.
- Contrasto alto, bersagli tattili ampi, `prefers-reduced-motion` rispettato.
- La partita resta sul dispositivo: nessun account, nessun tracciamento, nessuna rete.

## Cosa non è verificato

Il gioco è progettato per essere giocabile **dagli 8 anni senza aiuto** e a qualsiasi
scolarità, ma non è stato testato con persone reali. Le tre prove che chiuderebbero la
questione:

1. un bambino di 8-9 anni completa un tentativo senza spiegazioni;
2. un adulto con scolarità bassa capisce da solo che dal 9 si passa allo 0;
3. cinque bambini di 6-8 anni: almeno quattro completano un tentativo (sotto questa soglia
   la fascia "6-8" non va dichiarata).
