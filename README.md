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

### Foto degli attori (facoltative, solo versione web)

Con i dati TMDB (`actors-data.js`) il gioco può mostrare la foto di ogni attore. Lo script salva solo il **percorso** della foto; il gioco la carica da `image.tmdb.org` (formato `w185`) quando serve. Nessuna foto è inclusa nel repository né nell'app Android.

- Si disattivano da **Nuova partita → Regole → Foto degli attori: No**: in quel caso non viene contattato nessun servizio esterno.
- Nell'app Android le foto sono sempre disattivate.
- I diritti sulle foto restano dei rispettivi titolari; TMDB non ne rivendica la proprietà.
- **Logo TMDB**: i termini di TMDB chiedono di mostrare il loro logo nei Crediti. Scarica un logo approvato da <https://www.themoviedb.org/about/logos-attribution> e salvalo accanto a `index.html` con il nome `tmdb-logo.svg`: il gioco lo mostra nei Crediti quando ci sono i dati TMDB (se il file manca, non compare nulla).
- I dati TMDB non vanno conservati a lungo: rigenera `actors-data.js` periodicamente (i termini parlano di sei mesi: controlla il testo originale).

### Filtri per decennio e genere (facoltativi, solo con i dati TMDB)

Da **Nuova partita → Passo 1 → Filtri** puoi limitare il mazzo a certi **decenni** (fino agli anni '60 … anni 2020) e **generi** (horror, thriller, commedia, romantico, azione, …). Più scelte nello stesso gruppo valgono come «oppure»; decenni e generi insieme valgono come «e».

- Un attore entra nel mazzo se ha almeno **3 film** che rispettano i filtri. Con i filtri troppo stretti il gioco avvisa quanti attori restano e non fa partire la partita sotto i 4.
- I suggerimenti mostrano solo film che rispettano i filtri.
- **Solitario**: i filtri sono una sfida in più. I film fuori dai filtri vengono rifiutati («Fuori dai filtri»), e con i filtri attivi non c'è «Conta lo stesso».
- I filtri usati sono ricordati nella schermata dei risultati e nello storico.
- Servono i dati con anno e generi: rigenera `actors-data.js` con lo script aggiornato (ora tiene fino a 60 film per attore, `MAX_FILMS=60`). Senza quei dati, o nell'app Android, i filtri per decennio e genere non compaiono (resta la scelta Tutti / Internazionali / Italiani).

Le impostazioni sono divise in tre schermate: **1 Gioco e filtri**, **2 Regole**, **3 Giocatori**.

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
├── tmdb-logo.svg         (facoltativo, lo aggiungi tu) logo TMDB per i Crediti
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
