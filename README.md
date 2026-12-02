# Pulse

_Repository: [`pulsegame`](https://github.com/vigliafg/pulsegame)._

Un puzzle numerico giornaliero. **Non indovini un numero: lo costruisci, un passo alla volta.**

Ogni giorno una cifra di partenza e un ritmo nascosto di sette passi. Le cifre sono otto:
la prima è data, le altre sette seguono il ritmo. Dopo ogni tentativo ogni cifra si colora:
verde, arancione o nero.

## Regole

- Si parte da una cifra mostrata dal gioco (es. `9`).
- Ogni cifra successiva può essere **una in meno**, **la stessa**, **una in più**.
- Le cifre sono un anello: dal `9` il passo "uno in più" porta allo `0`.
- Dopo ogni tentativo ogni cifra si colora: **verde**, **arancione** o **nero**.
- Si vince quando tutte e sette le cifre sono verdi, entro **6 tentativi**.

I comandi sono tre tasti in colonna, a destra del tabellone: in alto la cifra più alta, in
centro la stessa, in basso la più bassa. Sui telefoni la colonna diventa una fila sotto il
tabellone (−1, =, +1 da sinistra a destra), così le cifre possono essere più larghe. Il
quarto tasto cancella l'ultima cifra. Non si può digitare un salto, non si può inviare una
riga incompleta, non esiste nessuno stato d'errore.

Quando la settima cifra entra, si apre in basso a destra un piccolo popup con il commento
e il pulsante **invia**: non c'è nessuna barra fissa in fondo, e l'altezza risparmiata va
al tabellone.

## Numeri del gioco

| | |
|---|---|
| Passi nascosti | 7 |
| Cifre da scrivere | 8 |
| Ritmi possibili | 3⁷ = **2187** |
| Giorni senza ripetizioni | **2187** (circa 6 anni) |
| Tentativi | 6 |
| Sonde minime teoriche | ~4 |

Il ritmo del giorno non è un sorteggio: è una **permutazione**

```
indice = (giorno × 311) mod 2187
```

letto in base 3 come sette passi. Ogni ritmo compare esattamente una volta per ciclo, poi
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

**Perché tre colori, uno per cifra.** Ogni cifra riceve un segnale, come in Wordle, e
basta guardarla per capire che cosa ha fatto:

| Colore | Significato |
|---|---|
| verde | la cifra è quella giusta, al posto giusto |
| arancione | la cifra c'è, ma da un'altra parte |
| nero | la cifra non compare nel numero |

Sono tre, non quattro: niente sfumature, niente barrette e niente intensità da
interpretare. Le ripetizioni si contano una volta sola, come in Wordle: prima si assegnano
i verdi, poi gli arancioni consumano le copie rimaste.

L'arancione sta al posto del rosso per un motivo: in ogni gioco il rosso significa
*sbagliato*, e qui indica invece "quasi". I tre colori si cambiano in una riga di
`styles.css` (`--hit`, `--near`, `--miss`).

Il numero delle cifre azzeccate non sta accanto al tabellone: la riga parla già da sola, e
il conteggio resta nei commenti sotto, dove serve a fare compagnia senza aggiungere un
secondo modo di leggere la stessa cosa.

Evidenziare le posizioni costa poco, ed è stato misurato: le cifre sono incatenate, quindi
sbagliare un passo corrompe anche tutti quelli dopo, e sapere *quali* cifre sono giuste
porta il caso peggiore di un giocatore sistematico a 5 tentativi su 6 (mediana 4), tanto
sui sette passi di prima quanto sugli otto di adesso. Non esiste il
giallo (cifra presente ma fuori posto) perché in una sequenza incatenata non avrebbe
significato.

**Perché il tema è chiaro.** Lo sfondo chiaro tiene le cifre al centro: le caselle hanno un
bordo pieno e spesso, e i tre colori del riscontro sono gli unici accenti saturi della
schermata. La cifra trovata si anima con un piccolo scatto, senza parole sopra. La palette
è «Cielo» (azzurro aperto su superfici bianche); tutte le tinte stanno in fondo a
`styles.css`, nelle variabili `:root`, e si cambiano lì senza toccare una regola.

**Perché la regola sta sullo schermo.** "Parti da 9 · ogni cifra −1 = +1 · sette passi" è
scritto sotto la testata, e il punto di domanda apre la spiegazione illustrata con un
esempio: la prima volta da sola, poi solo se la si chiede.

**Perché tre tasti, e perché in colonna.** Il vincolo del gioco è l'interfaccia, non una
regola scritta: nessun salto è digitabile, quindi non serve spiegare niente e non esiste
nessun errore da correggere. La colonna mette in alto la cifra più alta e in basso la più
bassa: la disposizione *è* la spiegazione, e il pollice trova il tasto senza leggere. Dal
`9` il tasto "+1" è lo `0`, e si impara premendo. Su schermi stretti la colonna si corica
in una fila sotto il tabellone — `−1`, `=`, `+1` da sinistra a destra — perché quei 56px
di larghezza, restituiti alle caselle, valgono un quinto in più di lato.

**Perché il tabellone è largo quanto lo schermo.** Con otto colonne la larghezza è il
limite, non l'altezza: il lato di una casella è `(larghezza − margini) / 8`, e il resto
dello spazio verticale resta margine. Per questo i tasti scendono sotto: ogni pixel tolto
ai lati torna alle cifre. Sul desktop la colonna dell'app è larga 800px e il lato arriva a
83px; su finestre basse è l'altezza a decidere, e il tabellone si stringe quanto basta per
entrare senza scroll. Anche il piede è sparito: commento e invio stanno in un popup che si
apre solo quando serve, così l'altezza non è più divisa con una barra fissa.

**Perché la cifra di partenza è fissa.** Con la partenza libera, `1 2 3 3 2` e `5 6 7 7 6`
sono la stessa ipotesi e danno lo stesso punteggio: chi gioca crede di aver sbagliato
quando ha ragione. La partenza fissa rende ogni riga un'ipotesi diversa.

**Perché niente catalogo.** Un elenco fisso di ritmi rende il gioco accessibile ma finito:
con venti ritmi, dopo venti giorni si gioca a memoria. Lo spazio aperto di 2187 ritmi è
comprensibile senza essere enumerabile, come le parole di Wordle.

**Perché 2187 e non 243.** Il canale di feedback cresce con la lunghezza: con otto cifre il
conteggio va da 0 a 7, cioè otto esiti invece di sei. Allungare la sequenza allarga lo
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
