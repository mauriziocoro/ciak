# Ciak!

Party game su attori e film da giocare con gli amici, passandosi un solo telefono
(oppure da soli). Un unico file HTML, senza server e senza dipendenze: si apre nel browser.

> Stato: prototipo. Il nome «Ciak!» è provvisorio.

## I giochi

- **Indovina l'attore** – un giocatore deve indovinare l'attore mentre gli altri (o i suoi compagni di squadra)
  dicono i film in cui recita. A tempo; a fine manche ha giocato una volta ciascuno.
- **Catena attore e film** – si estrae un attore, poi si alternano film e attori collegati. Chi passa o sbaglia
  rischia l'eliminazione; vince la manche l'ultimo rimasto. Le risposte le giudica il gruppo.
- **Indovina il film (bambini)** – si leggono ad alta voce i personaggi di un film, anche d'animazione, uno alla volta:
  meno personaggi servono, più punti si fanno (5 dopo il primo, 1 dopo il quinto). 90 secondi a turno.
- **Tutti i film dell'attore** – si estrae un attore e si dicono a turno i suoi film. Chi passa è eliminato se il giocatore
  dopo risponde; l'ultimo rimasto vince il punto di quell'attore.
- **In solitario** – scrivi più film possibile dell'attore estratto. L'app controlla i titoli (italiani o originali)
  e c'è un solo timer per tutta la partita, che si ferma quando passi all'attore successivo.

Modalità di gioco: tutti contro tutti oppure a squadre (2–4). I nomi dei giocatori e lo storico delle partite
restano nel browser del dispositivo (`localStorage`).

## Lingue

Il gioco è in **italiano** e **inglese**. Si cambia lingua con i pulsanti IT / EN (home, nuova partita, storico,
crediti) e la scelta viene memorizzata; alla prima visita si usa la lingua del browser.
I suggerimenti mostrano i titoli nella lingua scelta; nel solitario sono accettati titoli italiani, inglesi e originali.

Per aggiungere una lingua: in `index.html` copia il blocco `en` dentro `STR`, traducilo e aggiungi il codice a `LANGS`
e un pulsante in `langSwitch()`.

## Pagina dei crediti

Dalla home, **Crediti / Credits**: autore, link al codice, origine dei dati (con l'attribuzione richiesta da TMDB),
caratteri usati e nota sulla privacy.

## Provarlo in locale

Apri `index.html` con un doppio clic. Senza altri file usa una lista incorporata di 101 attori molto famosi.

## Dati da TMDB (facoltativo)

Per avere più attori e filmografie complete, genera `actors-data.js` con l'API di TMDB:

1. Crea un account gratuito su <https://www.themoviedb.org> e prendi il token in *Impostazioni → API*.
2. Dalla radice del progetto, con Node 18 o superiore:

   ```bash
   TMDB_KEY=il_tuo_token node scripts/build-data.mjs
   ```

   (PowerShell: `$env:TMDB_KEY="il_tuo_token"; node scripts/build-data.mjs`)
3. Lo script crea `actors-data.js` accanto a `index.html`; riapri il gioco e lo userà in automatico.

La chiave serve solo allo script e **non** viene scritta nel file generato. Non metterla mai nel repository.
Opzioni dello script (`ACTORS`, `MAX_FILMS`, `MIN_VOTES`, …) sono descritte in cima a `scripts/build-data.mjs`.

### Nota sui termini d'uso di TMDB

`actors-data.js` è nel `.gitignore`: il repository pubblico contiene solo la lista incorporata. Se vuoi pubblicare
anche i dati generati (per esempio su GitHub Pages), controlla prima i termini d'uso dell'API di TMDB
sulla conservazione dei dati e sull'uso commerciale. L'uso gratuito è consentito solo per progetti non commerciali.

## Pubblicarlo con GitHub Pages

1. Su GitHub: *Settings → Pages → Build and deployment → Deploy from a branch*.
2. Scegli il branch `main` e la cartella `/ (root)`.
3. Dopo qualche minuto il gioco è online su `https://mauriziocoro.github.io/ciak/`.

## Struttura

```
ciak/
├── index.html            il gioco (HTML, CSS e JavaScript in un solo file)
├── privacy.html          informativa sulla privacy (serve anche per Google Play)
├── scripts/
│   └── build-data.mjs    genera actors-data.js da TMDB
├── LICENSE               licenza MIT
├── package.json
├── .gitignore
└── README.md
```

## Da fare

- Pubblicare l'app Android (progetto `ciak-android`, WebView nativa con il gioco incluso).
- Serie TV e foto degli attori.
- Altre lingue.
- Scegliere il nome definitivo.

## Licenza

MIT: vedi il file `LICENSE`.

## Crediti

Questo prodotto usa l'API di TMDB ma non è approvato né certificato da TMDB.
Quando si usano i dati TMDB, l'app mostra questa dicitura nella home.
