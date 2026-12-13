# Scheda finale: schermata "Studio" (13/12/2026)

- **Obiettivo:** ricordare davvero le lezioni e saper scrivere la relazione sul power clean (consegna 23/12, scadenza 27/12 alle 23:59).
- **Per chi:** Stefano. Perde l'attenzione in 1–2 minuti se il ritmo è lento. Ricorda quello che fa col corpo, quello che spiega e i propri errori.
- **Dove:** nuova schermata "Studio" in cima all'app Setanta. Le lezioni lunghe restano sotto, come archivio.
- **Ogni giorno:**
  1. Countdown all'esame e barra "quanto hai capito".
  2. 5 domande di ripasso: prima rispondi a voce, poi tocchi tra 4 opzioni.
  3. Pezzi da 1–2 minuti, cioè video 3D del gesto con la voce, ognuno con 1 domanda.
  4. 10 secondi in piedi per mimare la fase.
  5. Mini-relazione guidata: fase → errore → correzione, con l'aiuto che sparisce piano piano.
- **Power clean:**
  - 3 fasi con 3 colori, come il tiro da fuori area:
    - blu: rincorsa controllata, cioè la prima tirata;
    - arancio: colpo secco, cioè l'esplosione;
    - verde: atterraggio in equilibrio, cioè la ricezione.
  - Rallentatore e fermo immagine su ogni fase, con un solo punto da guardare alla volta.
  - Il "perché" di ogni fase.
  - Confronto con lo strappo: solo le 3 differenze.
  - Errori divisi in gravi e piccoli.
  - Termini inglesi sempre con italiano e immagine.
- **Parole chiave:** 3 per lezione, ognuna in inglese e italiano, con immagine ed esempio dal calcio.
- **PDF nuovi:** li carichi in chat. Io estraggo le 3 parole, i pezzi e le domande, poi pubblico. Tutto gratis.
- **Vincoli:** niente spese, nessuna installazione senza il tuo sì, nessun dato inventato.

## Fatto (13/12/2026)
- Schermata "Studio" online (setanta-coach.vercel.app), prima voce della barra. Codice: `src/screens/Studio.tsx`, motore `src/lib/studio.ts` (con test), contenuti `src/data/studio.ts`.
- 35 parole (20 del power clean + 15 delle altre lezioni): inglese, pronuncia, italiano, detto facile, trucco, perché serve.
- 12 pezzi brevi con il video 3D, la voce, "guarda solo questo", 10 secondi da mimare e 1 domanda.
- 6 mini-relazioni (errori della lezione 8.1) con aiuto che cala: pieno → metà → niente.
- Ripetizione: prima volta 3 giuste nella sessione, poi ritorno dopo 1, 2, 3, 5 giorni. "Consolidato" = ricordato in 2 giorni diversi.

## Quando arriva un PDF nuovo
Caricarlo in chat e chiedere "aggiorna lo Studio". Si aggiungono a `src/data/studio.ts`: 3 parole (TERMS), i pezzi (BITES) e, se serve, mini-relazioni (REPORTS). Solo contenuti presi dal PDF.
