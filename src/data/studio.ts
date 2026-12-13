/**
 * Contenuti della schermata "Studio" (profilo di studio di Stefano, 13/12/2026: docs/profilo-studio/ nel repo setanta-coach).
 * Tutto viene dalle lezioni 7.1–13.1 (src/data/lessons): niente fatti nuovi.
 * Tre colori soltanto, sempre con lo stesso significato, come un tiro da fuori area:
 *  - blu = rincorsa controllata: partenza e prima tirata (criteri 1–9)
 *  - arancio = colpo secco: transizione e seconda tirata (criteri 10–21)
 *  - verde = atterraggio in equilibrio: ricezione e discesa (criteri 22–30)
 */

export type Phase = "blu" | "arancio" | "verde";

export const PHASES: Record<Phase, { name: string; criteria: string; kick: string; parts: string }> = {
  blu: { name: "Rincorsa", criteria: "1–9", kick: "la rincorsa controllata del tiro", parts: "partenza e prima tirata" },
  arancio: { name: "Colpo secco", criteria: "10–21", kick: "il colpo secco al pallone", parts: "transizione e seconda tirata" },
  verde: { name: "Atterraggio", criteria: "22–30", kick: "l'atterraggio in equilibrio", parts: "ricezione e discesa" },
};

export type Term = {
  id: string;
  /** parola giusta, in inglese (o il termine tecnico) */
  en: string;
  /** come si legge, all'italiana */
  say: string;
  it: string;
  /** detto facile */
  plain: string;
  /** il trucco per non scordarla */
  trick: string;
  /** perché ti serve all'esame */
  why: string;
  phase?: Phase;
  criteria?: string;
  lesson: string;
};

/** In ordine di importanza: prima il power clean (esame), poi le altre lezioni. 3 nuove al giorno. */
export const TERMS: Term[] = [
  {
    id: "power-clean",
    en: "power clean",
    say: "pàuer clìin",
    it: "girata (di potenza)",
    plain: "Porti il bilanciere da terra alle spalle in un solo gesto, e lo ricevi in alto, in un quarto di squat.",
    trick: "Power = potenza, clean = pulito: il bilanciere arriva pulito sulle spalle con un colpo di potenza.",
    why: "È il gesto del video dell'esame. Tutto il resto parte da qui.",
    lesson: "8.1",
  },
  {
    id: "checklist",
    en: "checklist",
    say: "ciècklist",
    it: "lista dei 30 criteri NSCA",
    plain: "Per ogni criterio scrivi 1 se l'atleta lo rispetta, 0 se no. Poi fai il totale.",
    trick: "Check = controlla, list = lista: la lista dei controlli, come quella del pilota prima del decollo.",
    why: "Vale 60 punti su 100: 2 per ogni criterio giudicato bene. È più di metà voto.",
    lesson: "13.1",
  },
  {
    id: "first-pull",
    en: "first pull",
    say: "fèrst pul",
    it: "prima tirata",
    plain: "Il bilanciere va da terra fino alle ginocchia. È la fase del controllo, non della velocità.",
    trick: "First = primo, pull = tira (come la scritta sulle porte). È la rincorsa del tiro: decisa ma controllata.",
    why: "Criteri 7–9. Il 7 (anche e spalle salgono insieme) è quello che prende 0 più spesso nei video.",
    phase: "blu",
    criteria: "7–9",
    lesson: "8.1",
  },
  {
    id: "bar-path",
    en: "bar path",
    say: "bar pàth",
    it: "traiettoria del bilanciere",
    plain: "La strada che fa il bilanciere. Nella girata sale quasi dritta, vicinissima alle gambe e al busto.",
    trick: "Path = sentiero. Il bilanciere deve restare sul sentiero, attaccato al corpo, come la palla incollata al piede nel dribbling.",
    why: "Criteri 4, 9 e 15. Se il bilanciere va avanti, l'atleta finisce sulle punte e deve correggere dopo.",
    phase: "blu",
    criteria: "4, 9, 15",
    lesson: "8.1",
  },
  {
    id: "neutral-spine",
    en: "neutral spine",
    say: "niùtral spàin",
    it: "schiena neutra",
    plain: "La schiena nella sua forma naturale: né curva in avanti, né inarcata troppo.",
    trick: "Neutral = neutro, come la marcia in folle: né avanti né indietro. Spine = spina dorsale.",
    why: "Torna nei criteri 7, 12 e 25. Una schiena tonda è anche un rischio con carichi pesanti.",
    phase: "blu",
    criteria: "7, 12, 25",
    lesson: "8.1",
  },
  {
    id: "scoop",
    en: "scoop (double knee bend)",
    say: "scùup · dàbol nìi bend",
    it: "transizione (doppia flessione del ginocchio)",
    plain: "Appena il bilanciere supera le ginocchia, le anche vanno avanti e le ginocchia si ripiegano un poco sotto la sbarra.",
    trick: "Scoop è la paletta del gelato: le ginocchia raccolgono il bilanciere da sotto. Double knee bend = il ginocchio si piega due volte.",
    why: "Criteri 10–13. È veloce e si vede solo al rallentatore: se manca, l'atleta tira di schiena.",
    phase: "arancio",
    criteria: "10–13",
    lesson: "8.1",
  },
  {
    id: "ssc",
    en: "stretch-shortening cycle",
    say: "strètch-sciòrtening sàikol",
    it: "ciclo allungamento-accorciamento",
    plain: "Il muscolo prima si allunga un attimo, poi si accorcia con più forza. Come un elastico tirato.",
    trick: "Stretch = allunga, shorten = accorcia: prima tiri l'elastico, poi lui scatta.",
    why: "Spiega perché serve la transizione: è il piccolo caricamento prima della seconda tirata.",
    phase: "arancio",
    criteria: "10–13",
    lesson: "8.1",
  },
  {
    id: "second-pull",
    en: "second pull",
    say: "sècond pul",
    it: "seconda tirata",
    plain: "La fase di potenza: dal bilanciere sulle cosce fino alla massima spinta verso l'alto.",
    trick: "Second = secondo. È il colpo secco al pallone dopo la rincorsa.",
    why: "Criteri 14–21: otto criteri, 16 punti di checklist. Guardali uno alla volta.",
    phase: "arancio",
    criteria: "14–21",
    lesson: "8.1",
  },
  {
    id: "triple-extension",
    en: "triple extension",
    say: "tripol extènscion",
    it: "tripla estensione",
    plain: "Anche, ginocchia e caviglie si distendono insieme, forte e veloce. È lei che fa salire il bilanciere, non le braccia.",
    trick: "Tre articolazioni che si aprono insieme: è lo stacco del colpo di testa.",
    why: "Criteri 14 e 21. Se è incompleta: fretta di andare sotto, poca potenza, carico troppo alto o fatica.",
    phase: "arancio",
    criteria: "14, 21",
    lesson: "8.1",
  },
  {
    id: "shrug",
    en: "shrug",
    say: "sciràg",
    it: "scrollata di spalle",
    plain: "Appena le gambe sono distese, alzi subito le spalle verso le orecchie, con i gomiti ancora tesi.",
    trick: "È il gesto del «boh, non lo so»: spalle su, braccia lunghe.",
    why: "Criteri 17 e 18. L'ordine giusto è gambe → spalle → braccia.",
    phase: "arancio",
    criteria: "17–18",
    lesson: "8.1",
  },
  {
    id: "early-arm-bend",
    en: "early arm bend",
    say: "èrli arm bend",
    it: "braccia piegate troppo presto",
    plain: "Errore: l'atleta piega i gomiti prima di aver finito la spinta delle gambe. Tira di bicipiti e perde potenza.",
    trick: "Early = presto. Le braccia sono corde: tengono, non tirano.",
    why: "Criteri 16 e 18. Correttivo: hang power clean e high pull, con il cue «braccia come corde».",
    phase: "arancio",
    criteria: "16, 18",
    lesson: "8.1",
  },
  {
    id: "catch",
    en: "catch",
    say: "càtch",
    it: "ricezione",
    plain: "Ti tiri sotto il bilanciere e lo blocchi sulle spalle, in un quarto di squat.",
    trick: "Catch = prendere al volo, come il portiere che blocca il pallone senza farlo rimbalzare.",
    why: "Criteri 22–27. Guarda il busto di lato e i piedi di fronte.",
    phase: "verde",
    criteria: "22–27",
    lesson: "8.1",
  },
  {
    id: "rack",
    en: "front rack position",
    say: "frònt ràck posìscion",
    it: "posizione del bilanciere sulle spalle",
    plain: "Bilanciere su deltoidi anteriori e clavicole, gomiti in alto, braccia parallele al pavimento, come nel front squat.",
    trick: "Rack = mensola. Le spalle fanno da mensola e il bilanciere ci si appoggia.",
    why: "Criteri 22 e 25. Il 25 vale 0 se manca anche un solo pezzo.",
    phase: "verde",
    criteria: "22, 25",
    lesson: "8.1",
  },
  {
    id: "quarter-squat",
    en: "quarter squat",
    say: "quòrter scuòt",
    it: "un quarto di squat",
    plain: "Un piegamento piccolo: anche e ginocchia un po' piegate, non lo squat completo.",
    trick: "Quarter = un quarto, come il quarto d'ora: poco. Per questo si chiama «power» clean.",
    why: "Criterio 23. È ciò che distingue la girata di potenza da quella completa.",
    phase: "verde",
    criteria: "23",
    lesson: "8.1",
  },
  {
    id: "elbows-high",
    en: "elbows high",
    say: "èlbous hài",
    it: "gomiti alti",
    plain: "Nella ricezione i gomiti stanno in alto e in avanti, con le braccia parallele al pavimento.",
    trick: "Elbow = gomito, high = alto. È un cue: due parole che l'atleta capisce al volo.",
    why: "Gomiti bassi (criterio 25) è uno degli errori più comuni: spesso dipende dalla mobilità di polsi, dorsali e torace.",
    phase: "verde",
    criteria: "25",
    lesson: "8.1",
  },
  {
    id: "cue",
    en: "cue",
    say: "chiù",
    it: "istruzione breve da dare all'atleta",
    plain: "Una frase corta che l'atleta capisce mentre si muove. Pochi cue, uno alla volta.",
    trick: "A teatro il cue è la battuta che ti dice «tocca a te». Corto, chiaro, al momento giusto.",
    why: "Nella parte b) servono le istruzioni tecniche: sono i cue.",
    criteria: "parte b",
    lesson: "13.1",
  },
  {
    id: "acute-variables",
    en: "acute variables",
    say: "achiùt vèriabols",
    it: "variabili acute",
    plain: "I numeri dell'esercizio: serie, ripetizioni, carico e recupero.",
    trick: "Le 4 cose che scrivi sulla lavagna dello spogliatoio: quante serie, quante volte, quanto peso, quanto riposo.",
    why: "Parte b): 20 punti. Il massimo arriva solo se le metti tutte e 4 per ogni correttivo.",
    criteria: "parte b",
    lesson: "13.1",
  },
  {
    id: "hang-power-clean",
    en: "hang power clean",
    say: "hèng pàuer clìin",
    it: "girata dalla sospensione",
    plain: "Girata che parte con il bilanciere già sopra il ginocchio, non da terra.",
    trick: "Hang = appeso. Il bilanciere parte appeso alle braccia, già in alto.",
    why: "Correttivo per le braccia piegate presto: 3–5 serie da 2–3. Progressione: sopra il ginocchio, sotto, poi da terra.",
    lesson: "8.1",
  },
  {
    id: "clean-pull",
    en: "clean pull",
    say: "clìin pul",
    it: "tirata di girata",
    plain: "Fai tutta la tirata come nella girata, ma senza ricevere il bilanciere sulle spalle.",
    trick: "Solo pull, niente catch: alleni la spinta e basta.",
    why: "Correttivo per la tripla estensione incompleta. Si può caricare più della girata perché non lo ricevi.",
    lesson: "8.1",
  },
  {
    id: "front-squat",
    en: "front squat",
    say: "frònt scuòt",
    it: "squat frontale",
    plain: "Squat con il bilanciere davanti, sulle spalle, nella stessa posizione della ricezione.",
    trick: "Front = davanti. Stesso «rack» della girata, ma scendi e risali.",
    why: "Correttivo per gomiti bassi e ricezione debole: 3–4 serie da 3–5, cue «gomiti in alto».",
    lesson: "8.1",
  },
  // ——— altre lezioni: 3 per lezione ———
  { id: "snatch", en: "snatch", say: "snàtch", it: "strappo", plain: "Il bilanciere va da terra a sopra la testa in un solo gesto.", trick: "Snatch = strappare via: lo strappi da terra fin sopra la testa.", why: "Con la girata si confonde: lo strappo finisce a braccia tese sopra la testa.", lesson: "7.1" },
  { id: "clean-and-jerk", en: "clean and jerk", say: "clìin end gèrk", it: "slancio", plain: "Due gesti: girata (alle spalle) e poi spinta (sopra la testa).", trick: "Clean porta alle spalle, jerk spinge su: prima pulito, poi lo scatto.", why: "È l'altra alzata olimpica, insieme allo strappo.", lesson: "7.1" },
  { id: "rfd", en: "rate of force development (RFD)", say: "rèit of fòrs devèlopment", it: "tasso di sviluppo della forza", plain: "Quanto in fretta riesci a tirare fuori forza.", trick: "Rate = velocità. Non quanta forza, ma quanto presto: lo scatto sul primo metro.", why: "Le alzate olimpiche lo migliorano: è il motivo per usarle con i calciatori.", lesson: "7.1" },
  { id: "hook-grip", en: "hook grip", say: "hùk grip", it: "presa a gancio", plain: "Il pollice sta sotto le altre dita: la presa tiene di più.", trick: "Hook = gancio: il pollice è agganciato sotto le dita.", why: "Una delle due prese dello strappo: dà più potenza nella tirata.", lesson: "7.2" },
  { id: "overhead-squat", en: "overhead squat", say: "overhèd scuòt", it: "squat con bilanciere sopra la testa", plain: "Squat profondo tenendo il bilanciere sopra la testa a braccia tese.", trick: "Overhead = sopra la testa.", why: "È la posizione di arrivo dello strappo e serve come screening della mobilità.", lesson: "7.2" },
  { id: "under-pulling", en: "under-pulling", say: "ànder-pùling", it: "andare sotto troppo presto", plain: "Errore: l'atleta va sotto il bilanciere prima di aver finito di tirare.", trick: "Under = sotto: ci vai sotto prima del tempo.", why: "Spesso nasce da una tripla estensione mancata.", lesson: "7.2" },
  { id: "power-snatch", en: "power snatch", say: "pàuer snàtch", it: "strappo di potenza", plain: "Strappo ricevuto in alto, in un quarto di squat.", trick: "Power = ricezione alta, come nel power clean.", why: "Utile a chi fatica nello squat profondo.", lesson: "7.3" },
  { id: "snatch-balance", en: "snatch balance", say: "snàtch bàlans", it: "equilibrio dello strappo", plain: "Dal bilanciere sulla schiena, piccolo piegamento, spinta e ti metti sotto in overhead squat.", trick: "Balance = equilibrio: alleni il trovarti stabile sotto il bilanciere.", why: "Allena l'incastro finale dello strappo, il tempismo e la fiducia.", lesson: "7.3" },
  { id: "hang", en: "hang", say: "hèng", it: "dalla sospensione", plain: "Partenza con il bilanciere già sopra il ginocchio.", trick: "Hang = appeso alle braccia.", why: "Altezza di partenza regolabile: aiuta chi fatica a partire da terra.", lesson: "7.3" },
  { id: "dip", en: "dip", say: "dìp", it: "piegamento", plain: "Il piccolo piegamento delle gambe prima della spinta, non oltre un quarto di squat, busto dritto.", trick: "Dip = tuffo breve: scendi poco e risali subito.", why: "Dip troppo profondo o in avanti sono errori tipici della spinta.", lesson: "8.2" },
  { id: "drive", en: "drive", say: "dràiv", it: "spinta delle gambe", plain: "Tripla estensione veloce dopo il dip: sono le gambe a lanciare il bilanciere.", trick: "Drive = guidare forte, dare gas.", why: "Nel drive le braccia sono ancora passive.", lesson: "8.2" },
  { id: "press-out", en: "press out", say: "près àut", it: "finire di spingere con le braccia", plain: "Errore: le braccia finiscono di distendersi dopo, invece di bloccarsi subito.", trick: "Press out = spingere fuori lentamente.", why: "Correzione: carico più basso e blocca subito.", lesson: "8.2" },
  { id: "split-jerk", en: "split jerk", say: "split gèrk", it: "slancio in affondo", plain: "Ricevi il bilanciere sopra la testa con le gambe a forbice, un piede avanti e uno dietro.", trick: "Split = dividere: le gambe si dividono.", why: "Curva di apprendimento lunga: per i calciatori spesso basta il power jerk.", lesson: "8.3" },
  { id: "power-jerk", en: "power jerk", say: "pàuer gèrk", it: "slancio di potenza", plain: "I piedi saltano un po' di lato e ricevi sopra la testa in un quarto di squat.", trick: "Ancora power = ricezione alta.", why: "Semplice, molto usato nella preparazione dei calciatori.", lesson: "8.3" },
  { id: "squat-jerk", en: "squat jerk", say: "scuòt gèrk", it: "slancio in squat", plain: "Ricevi sopra la testa in squat profondo.", trick: "Squat = in basso del tutto.", why: "Variante da specialisti: ai calciatori non serve.", lesson: "8.3" },
];

export type Clip = { src: string; poster: string; from: number; to: number; rate: number };

const PC = { src: "/video/8.1-girata-3d.mp4", poster: "/video/8.1-girata-3d.jpg" };
const SN = { src: "/video/7.1-strappo-3d.mp4", poster: "/video/7.1-strappo-3d.jpg" };

/** Momenti del video 3D della girata (secondi): 0–3,5 velocità vera, dalla 6,0 al rallentatore. */
export const CLIPS = {
  intera: { ...PC, from: 0, to: 3.6, rate: 1 },
  partenza: { ...PC, from: 6.0, to: 6.7, rate: 0.5 },
  prima: { ...PC, from: 6.4, to: 8.5, rate: 0.75 },
  transizione: { ...PC, from: 8.2, to: 9.4, rate: 0.5 },
  seconda: { ...PC, from: 9.2, to: 11.0, rate: 0.6 },
  ricezione: { ...PC, from: 10.8, to: 13.3, rate: 0.75 },
  discesa: { ...PC, from: 3.6, to: 5.9, rate: 0.75 },
  strappo: { ...SN, from: 0, to: 4.6, rate: 1 },
} satisfies Record<string, Clip>;

export type Quiz = { q: string; options: [string, string, string, string]; answer: 0 | 1 | 2 | 3; why: string };

export type Bite = {
  id: string;
  title: string;
  phase?: Phase;
  criteria?: string;
  clip: Clip;
  /** cosa guardare, uno solo */
  look: string;
  /** la voce: 30–60 secondi */
  say: string;
  /** perché questa fase esiste */
  purpose: string;
  /** 10 secondi in piedi */
  mime: string;
  terms: string[];
  quiz: Quiz;
};

export const BITES: Bite[] = [
  {
    id: "mappa",
    title: "La mappa in 3 colori",
    clip: CLIPS.intera,
    look: "Guarda tutto il gesto, una volta, a velocità vera.",
    say: "Il power clean porta il bilanciere da terra alle spalle in un colpo solo. I 30 criteri della NSCA sono divisi in sei fasi, ma tu le ricordi con tre colori, come un tiro da fuori area. Blu, la rincorsa controllata: partenza e prima tirata, criteri da 1 a 9. Arancio, il colpo secco: transizione e seconda tirata, criteri da 10 a 21. Verde, l'atterraggio in equilibrio: ricezione e discesa, criteri da 22 a 30.",
    purpose: "Con tre blocchi sai sempre dove sei nella checklist.",
    mime: "In piedi: braccia lunghe giù (blu), sali sulle punte (arancio), gomiti avanti alle spalle (verde).",
    terms: ["power-clean", "checklist"],
    quiz: {
      q: "Il criterio 17 in che colore cade?",
      options: ["Blu", "Arancio", "Verde", "In nessuno"],
      answer: 1,
      why: "L'arancio va dal 10 al 21: transizione e seconda tirata. Il 17 è lo shrug.",
    },
  },
  {
    id: "partenza",
    title: "Partenza: criteri 1–6",
    phase: "blu",
    criteria: "1–6",
    clip: CLIPS.partenza,
    look: "Ferma il video prima che il bilanciere si stacchi. Guarda solo dove sta il bilanciere rispetto ai piedi.",
    say: "Tutto parte da terra. Piedi tra la larghezza delle anche e delle spalle, ginocchia allineate ai piedi. Anche più basse delle spalle, presa prona larga come le spalle. Gomiti tesi, braccia fuori dalle ginocchia. Il bilanciere sta circa tre centimetri davanti agli stinchi, sopra il centro del piede. E ogni ripetizione parte dalla stessa posizione.",
    purpose: "Se la partenza è sbagliata, il resto si rompe.",
    mime: "Accovacciati come per prendere il bilanciere: anche sotto le spalle, braccia lunghe, schiena dritta. Tieni 5 secondi.",
    terms: ["neutral-spine"],
    quiz: {
      q: "Quanto sta lontano il bilanciere dagli stinchi alla partenza (criterio 4)?",
      options: ["Attaccato agli stinchi", "Circa 3 centimetri davanti", "Circa 10 centimetri davanti", "Sopra le punte dei piedi"],
      answer: 1,
      why: "Circa 3 cm davanti agli stinchi, più o meno sopra il centro del piede.",
    },
  },
  {
    id: "prima",
    title: "Prima tirata: criteri 7–9",
    phase: "blu",
    criteria: "7–9",
    clip: CLIPS.prima,
    look: "Guarda solo la linea spalla–anca: deve restare con la stessa inclinazione fino al ginocchio.",
    say: "La prima tirata, in inglese first pull, porta il bilanciere da terra alle ginocchia. È la rincorsa: decisa ma controllata. Anche e spalle salgono insieme, l'angolo del busto resta uguale. Gomiti tesi, braccia come corde. Il bilanciere sale vicinissimo agli stinchi. Se le anche scattano su per prime, il busto si piega e la seconda tirata perde forza.",
    purpose: "Mettere il bilanciere nel punto giusto per l'esplosione, senza sprecarla.",
    mime: "Dalla posizione accovacciata, sali piano fino alle ginocchia tenendo il busto con lo stesso angolo. 3 volte.",
    terms: ["first-pull", "bar-path"],
    quiz: {
      q: "Qual è il criterio che prende 0 più spesso nei video?",
      options: ["Il 7: anche e spalle salgono insieme", "Il 22: bilanciere sulle clavicole", "Il 30: reset", "Il 2: la presa"],
      answer: 0,
      why: "Il 7: spesso le anche salgono prima delle spalle.",
    },
  },
  {
    id: "transizione",
    title: "Transizione (scoop): criteri 10–13",
    phase: "arancio",
    criteria: "10–13",
    clip: CLIPS.transizione,
    look: "Guarda solo le ginocchia: appena il bilanciere le supera, tornano sotto la sbarra.",
    say: "La transizione, in inglese scoop o double knee bend, è il ponte tra le due tirate. Il bilanciere supera le ginocchia, le anche vanno avanti, le ginocchia si ripiegano un poco sotto la sbarra. Il peso va verso il centro dei piedi, i talloni restano a terra. È veloce: nel video usa il rallentatore.",
    purpose: "Rimette le gambe in posizione forte e carica l'elastico dei muscoli: il ciclo allungamento-accorciamento.",
    mime: "Mani sulle cosce sopra il ginocchio: porta le anche avanti e piega appena le ginocchia, talloni giù. 3 volte.",
    terms: ["scoop", "ssc"],
    quiz: {
      q: "Nella transizione, i talloni…",
      options: ["Si alzano subito", "Restano a terra", "Si girano in fuori", "Si staccano e saltano"],
      answer: 1,
      why: "Criterio 11: il peso va verso il centro dei piedi ma i talloni restano a terra.",
    },
  },
  {
    id: "seconda",
    title: "Seconda tirata: criteri 14–21",
    phase: "arancio",
    criteria: "14–21",
    clip: CLIPS.seconda,
    look: "Guarda solo l'ordine: prima le gambe si distendono, poi le spalle salgono, solo alla fine i gomiti si piegano.",
    say: "La seconda tirata è il colpo secco. Con il bilanciere sulle cosce, tra ginocchia e metà coscia, anche, ginocchia e caviglie si distendono forte e veloce: è la triple extension. Il bilanciere passa vicino al busto. Gambe distese, subito lo shrug, la scrollata di spalle, con i gomiti ancora tesi. Solo dopo i gomiti si piegano, in alto e in fuori.",
    purpose: "Dare al bilanciere la massima velocità verso l'alto.",
    mime: "Salta piano sul posto: gambe distese, poi spalle alle orecchie, poi gomiti su in fuori. 3 volte, lento.",
    terms: ["second-pull", "triple-extension", "shrug"],
    quiz: {
      q: "Qual è l'ordine giusto nella seconda tirata?",
      options: ["Braccia, spalle, gambe", "Spalle, gambe, braccia", "Gambe, spalle, braccia", "Gambe e braccia insieme"],
      answer: 2,
      why: "Prima la tripla estensione delle gambe, poi lo shrug, solo alla fine le braccia.",
    },
  },
  {
    id: "braccia",
    title: "L'errore delle braccia: criteri 16 e 18",
    phase: "arancio",
    criteria: "16, 18",
    clip: CLIPS.seconda,
    look: "Guarda solo i gomiti: devono restare tesi finché le gambe non hanno finito.",
    say: "Errore comune: le braccia si piegano troppo presto, early arm bend. L'atleta tira di bicipiti e perde potenza. Cause possibili: l'abitudine a tirare di braccia, poca fiducia nelle gambe, la sequenza non ancora imparata. Correttivo: hang power clean e high pull, da tre a cinque serie da due o tre ripetizioni. Il cue: braccia come corde, prima le gambe, poi le spalle.",
    purpose: "Le braccia sono corde: tengono il bilanciere, la spinta la fanno le gambe.",
    mime: "Braccia lunghe giù: sali sulle punte tenendole tese, poi spalle su. Solo alla fine piega i gomiti. 3 volte.",
    terms: ["early-arm-bend", "hang-power-clean"],
    quiz: {
      q: "Quale cue dai per le braccia piegate presto?",
      options: ["Gomiti in alto", "Braccia come corde: prima le gambe, poi le spalle", "Spingi il pavimento", "Piedi piatti"],
      answer: 1,
      why: "«Braccia come corde, prima le gambe, poi le spalle» è il cue della lezione 8.1.",
    },
  },
  {
    id: "ricezione",
    title: "Ricezione: criteri 22–27",
    phase: "verde",
    criteria: "22–27",
    clip: CLIPS.ricezione,
    look: "Guarda solo i gomiti nell'istante in cui il bilanciere si appoggia: alti e avanti.",
    say: "La ricezione, in inglese catch, è l'atterraggio. Ruoti braccia e mani sotto la sbarra e ti pieghi in un quarto di squat. Il bilanciere si appoggia su deltoidi anteriori e clavicole: la front rack position. Gomiti alti, braccia parallele al pavimento, piedi piatti un po' più larghi della partenza, busto quasi dritto. Poi ti alzi con controllo.",
    purpose: "Bloccare il bilanciere sopra il centro di gravità, in equilibrio.",
    mime: "Mani davanti alle spalle, gomiti avanti e alti, piccolo piegamento. Tieni 5 secondi, poi su.",
    terms: ["catch", "rack", "quarter-squat"],
    quiz: {
      q: "Dove si appoggia il bilanciere nella ricezione?",
      options: ["Sulle mani", "Sui trapezi dietro la nuca", "Su deltoidi anteriori e clavicole", "Sul petto, sotto le clavicole"],
      answer: 2,
      why: "Criterio 22: deltoidi anteriori e clavicole, come nel front squat.",
    },
  },
  {
    id: "criterio25",
    title: "Il criterio più lungo: il 25",
    phase: "verde",
    criteria: "25",
    clip: CLIPS.ricezione,
    look: "Controlla un pezzo alla volta: gomiti, braccia, schiena, piedi.",
    say: "Il criterio 25 ha tanti pezzi: bilanciere su deltoidi e clavicole, testa avanti, polsi piegati indietro, gomiti del tutto flessi, braccia parallele al pavimento, schiena neutra, piedi piatti con il peso a metà piede. Se manca anche un solo pezzo, vale zero. L'errore più comune sono i gomiti bassi: può dipendere dalla mobilità di polsi, dorsali, tricipiti e torace.",
    purpose: "È il controllo finale: dice se la ricezione è davvero stabile.",
    mime: "Posizione di ricezione: tocca con le mani le spalle, alza i gomiti finché le braccia sono parallele al pavimento. 5 secondi.",
    terms: ["elbows-high", "front-squat"],
    quiz: {
      q: "Nel criterio 25 manca solo un pezzo. Che voto dai?",
      options: ["1, quasi tutto c'è", "0", "Mezzo punto", "Dipende dal carico"],
      answer: 1,
      why: "Ogni criterio vale 1 o 0: se manca un pezzo del 25, è 0.",
    },
  },
  {
    id: "discesa",
    title: "Discesa e reset: criteri 28–30",
    phase: "verde",
    criteria: "28–30",
    clip: CLIPS.discesa,
    look: "Guarda solo come il bilanciere arriva alle cosce: piano, con le ginocchia che ammortizzano.",
    say: "Gli ultimi tre criteri valgono sei punti e molti li dimenticano. Ruoti le braccia, gomiti indietro, e abbassi piano il bilanciere alle cosce piegando un poco anche e ginocchia. Poi anche e ginocchia scendono allo stesso ritmo, busto dritto, fino a terra. Infine rimetti a posto piedi e presa per la ripetizione dopo. Tu giudichi sulla checklist, non sull'abitudine della palestra di lasciarlo cadere.",
    purpose: "Ogni ripetizione deve ripartire dalla stessa posizione corretta.",
    mime: "Mani alle spalle, poi giù alle cosce piegando le ginocchia, poi giù fino a terra con il busto dritto.",
    terms: [],
    quiz: {
      q: "L'atleta lascia cadere il bilanciere dall'alto. Il criterio 28?",
      options: ["1, in palestra si fa così", "0: la checklist vuole la discesa controllata", "Non si giudica", "Mezzo punto"],
      answer: 1,
      why: "La checklist NSCA descrive la discesa controllata: giudichi su quella.",
    },
  },
  {
    id: "strappo",
    title: "Girata o strappo? 3 differenze",
    clip: CLIPS.strappo,
    look: "Guarda solo dove finisce il bilanciere: sopra la testa, non sulle spalle.",
    say: "Girata e strappo si somigliano, ma hanno tre differenze. Uno, la presa: nella girata è larga come le spalle o poco di più, nello strappo è molto più larga. Due, dove arriva il bilanciere: nella girata sulle spalle, nello strappo sopra la testa a braccia tese. Tre, dove parte l'esplosione: nella girata con il bilanciere sulle cosce, nello strappo quando sfiora i fianchi.",
    purpose: "Se le confondi, giudichi con i criteri sbagliati.",
    mime: "Mani strette davanti alle spalle (girata), poi mani larghe sopra la testa (strappo). 3 volte.",
    terms: ["snatch"],
    quiz: {
      q: "Dove finisce il bilanciere nello snatch?",
      options: ["Sulle spalle", "Sopra la testa a braccia tese", "Alle cosce", "Dietro la nuca"],
      answer: 1,
      why: "Snatch = strappo: finisce sopra la testa. Il power clean finisce sulle spalle.",
    },
  },
  {
    id: "gravi",
    title: "Errore grave o piccolo?",
    clip: CLIPS.intera,
    look: "Pensa a quale errore viene prima nella catena.",
    say: "Nella checklist ogni criterio vale uguale: uno o zero. Ma per scegliere le 4 aree della parte a) usa tre domande. Viene presto nel gesto? Un errore all'inizio ne crea altri dopo, come le anche che salgono prima. Tocca più criteri? I gomiti bassi toccano il 25, il bilanciere lontano il 4 e il 9. Riguarda la sicurezza? La schiena tonda con carichi pesanti è un rischio.",
    purpose: "Le 4 aree migliori sono quelle che spiegano più errori.",
    mime: "Conta sulle dita le 3 domande: presto? più criteri? sicurezza?",
    terms: ["checklist"],
    quiz: {
      q: "Per la parte a) quale errore conviene scegliere per primo?",
      options: ["Quello più strano da vedere", "Quello che viene presto e ne causa altri", "Quello dell'ultimo criterio", "Quello più facile da scrivere"],
      answer: 1,
      why: "Un errore che arriva presto, come le anche prima delle spalle, rovina anche le fasi dopo.",
    },
  },
  {
    id: "correttivo",
    title: "Come si scrive un correttivo",
    clip: CLIPS.prima,
    look: "Ricorda la formula: esercizio, numeri, cue.",
    say: "Nella parte b) ogni correttivo ha tre pezzi. L'esercizio. Le variabili acute: serie, ripetizioni, carico e recupero. E il cue, la frase corta per l'atleta. Per la potenza la NSCA indica da tre a cinque serie da una a cinque ripetizioni, con recuperi di due-cinque minuti. Per la tecnica, carichi leggeri, tre-cinque serie da due-tre. Progressione dall'alto: sopra il ginocchio, sotto, poi da terra.",
    purpose: "Senza tutti i numeri e il cue, la parte b) non arriva al massimo.",
    mime: "Conta sulle dita: esercizio, serie, ripetizioni, carico, recupero, cue. Sei dita.",
    terms: ["acute-variables", "cue", "clean-pull"],
    quiz: {
      q: "Quali sono le variabili acute?",
      options: ["Esercizio e cue", "Serie, ripetizioni, carico e recupero", "Fasi e criteri", "Mobilità e forza"],
      answer: 1,
      why: "Le variabili acute sono i numeri: serie, ripetizioni, carico e recupero.",
    },
  },
];

/** Mini-relazione: un errore visto nel video, da scrivere in 3 righe. Tutto dalla lezione 8.1. */
export type ReportCase = {
  id: string;
  seen: string;
  clip: Clip;
  phase: Phase;
  row1: { right: string; wrong: [string, string, string]; hint: string };
  row2: { right: string; wrong: [string, string, string]; hint: string };
  row3: { right: string; wrong: [string, string, string]; hint: string };
};

export const REPORTS: ReportCase[] = [
  {
    id: "anche",
    seen: "Di lato: appena il bilanciere si stacca, le anche salgono più veloci delle spalle e il busto si piega in avanti.",
    clip: CLIPS.prima,
    phase: "blu",
    row1: { right: "Prima tirata · criterio 7", wrong: ["Ricezione · criterio 25", "Seconda tirata · criterio 17", "Partenza · criterio 2"], hint: "Succede appena il bilanciere si stacca: è blu." },
    row2: {
      right: "Può dipendere da quadricipiti deboli rispetto alla catena posteriore, poca mobilità di caviglia o anca, o dal voler strappare il bilanciere da terra",
      wrong: ["Dipende sicuramente dalla presa troppo larga", "Dipende dai gomiti bassi", "Non ha cause, è normale"],
      hint: "Famiglie di cause: forza, mobilità, apprendimento. E si dice «può dipendere».",
    },
    row3: {
      right: "Stacco da girata o stacco rumeno, 3–4 serie da 3–5. Cue: «spingi il pavimento, petto e anche salgono insieme»",
      wrong: ["Front squat 3–4 × 3–5. Cue: «gomiti in alto»", "Clean pull 3–5 × 2–3. Cue: «salta col bilanciere»", "Muscle clean. Cue: «piedi piatti»"],
      hint: "Il cue parla di anche e petto insieme.",
    },
  },
  {
    id: "lontano",
    seen: "Di lato: il bilanciere si allontana dagli stinchi già nella prima tirata e l'atleta va sulle punte.",
    clip: CLIPS.prima,
    phase: "blu",
    row1: { right: "Partenza e prima tirata · criteri 4 e 9", wrong: ["Ricezione · criterio 24", "Seconda tirata · criterio 19", "Discesa · criterio 29"], hint: "Bar path vicino agli stinchi: blu." },
    row2: {
      right: "Può dipendere da una partenza troppo avanti, dal peso sulle punte e da dorsali poco attivi",
      wrong: ["Dipende dal carico troppo leggero", "Dipende dalla discesa veloce", "Dipende dai polsi poco mobili"],
      hint: "Pensa a dove parte il bilanciere e a dove sta il peso.",
    },
    row3: {
      right: "Clean pull con pausa sotto il ginocchio, 3–5 serie da 2–3, carico leggero. Cue: «sbarra sulle gambe, spingi la sbarra indietro»",
      wrong: ["Hang power clean. Cue: «braccia come corde»", "Front squat. Cue: «gomiti in alto»", "Tall clean. Cue: «tirati sotto veloce»"],
      hint: "La pausa sotto il ginocchio insegna a tenere la sbarra vicina.",
    },
  },
  {
    id: "braccia",
    seen: "Di fronte: i gomiti si piegano mentre le gambe stanno ancora spingendo.",
    clip: CLIPS.seconda,
    phase: "arancio",
    row1: { right: "Seconda tirata · criteri 16 e 18", wrong: ["Prima tirata · criterio 8", "Ricezione · criterio 23", "Transizione · criterio 11"], hint: "Succede durante la spinta delle gambe: arancio." },
    row2: {
      right: "Può dipendere dall'abitudine a tirare di braccia, da poca fiducia nelle gambe o da una sequenza non ancora imparata",
      wrong: ["Dipende sicuramente dai femori lunghi", "Dipende dai piedi troppo larghi", "Dipende dalla discesa"],
      hint: "È coordinazione e apprendimento.",
    },
    row3: {
      right: "Hang power clean da sopra il ginocchio e high pull, 3–5 serie da 2–3. Cue: «braccia come corde, prima le gambe, poi le spalle»",
      wrong: ["Stacco rumeno. Cue: «spingi il pavimento»", "Front squat. Cue: «gomiti in alto»", "Clean pull con pausa. Cue: «sbarra sulle gambe»"],
      hint: "Corde: tengono, non tirano.",
    },
  },
  {
    id: "estensione",
    seen: "Di lato: l'atleta va sotto il bilanciere prima che anche, ginocchia e caviglie siano distese del tutto.",
    clip: CLIPS.seconda,
    phase: "arancio",
    row1: { right: "Seconda tirata · criteri 14 e 21", wrong: ["Partenza · criterio 6", "Ricezione · criterio 22", "Discesa · criterio 30"], hint: "Triple extension: arancio." },
    row2: {
      right: "Può dipendere da fretta di andare sotto il bilanciere, poca potenza, carico troppo alto o fatica",
      wrong: ["Dipende sicuramente dalla presa", "Dipende dalla schiena neutra", "Dipende dal reset"],
      hint: "Fretta, potenza, carico, fatica.",
    },
    row3: {
      right: "Clean pull, anche più pesante della girata, 3–5 serie da 1–5, recupero 2–5 minuti. Cue: «salta col bilanciere, finisci sulle punte»",
      wrong: ["Front squat. Cue: «gomiti in alto»", "Stacco rumeno. Cue: «petto e anche insieme»", "Mobilità dei polsi. Cue: «braccia parallele»"],
      hint: "Solo tirata, niente ricezione.",
    },
  },
  {
    id: "gomiti",
    seen: "Di lato: nella ricezione i gomiti restano bassi e il bilanciere sta sulle mani, non sulle spalle.",
    clip: CLIPS.ricezione,
    phase: "verde",
    row1: { right: "Ricezione · criterio 25", wrong: ["Seconda tirata · criterio 20", "Prima tirata · criterio 8", "Partenza · criterio 3"], hint: "Atterraggio: verde." },
    row2: {
      right: "Può dipendere da poca mobilità di polsi, dorsali, tricipiti e colonna toracica",
      wrong: ["Dipende dalle anche che salgono prima", "Dipende dalla presa a gancio", "Dipende dal dip troppo profondo"],
      hint: "È mobilità.",
    },
    row3: {
      right: "Mobilità di polsi e dorsali più front squat, 3–4 serie da 3–5. Cue: «gomiti in alto, braccia parallele al pavimento»",
      wrong: ["Clean pull. Cue: «salta col bilanciere»", "Hang power clean. Cue: «braccia come corde»", "Stacco da girata. Cue: «spingi il pavimento»"],
      hint: "Elbows high.",
    },
  },
  {
    id: "avanti",
    seen: "Di lato: la ricezione è morbida e in avanti, con i talloni che si alzano.",
    clip: CLIPS.ricezione,
    phase: "verde",
    row1: { right: "Ricezione · criteri 25 e 26", wrong: ["Transizione · criterio 13", "Prima tirata · criterio 7", "Discesa · criterio 28"], hint: "Busto e piedi nell'atterraggio: verde." },
    row2: {
      right: "Può dipendere dal bilanciere lontano dal corpo, dal peso sulle punte e da poca forza nel front squat",
      wrong: ["Dipende dai gomiti troppo alti", "Dipende dalla presa stretta", "Non ha cause"],
      hint: "Bilanciere lontano + peso avanti + forza.",
    },
    row3: {
      right: "Muscle clean e tall clean, 3–5 serie da 2–3, carico leggero. Cue: «tirati sotto veloce, piedi piatti»",
      wrong: ["Stacco rumeno. Cue: «spingi il pavimento»", "Clean pull con pausa. Cue: «sbarra sulle gambe»", "High pull. Cue: «braccia come corde»"],
      hint: "Sotto veloce, piedi piatti.",
    },
  },
];

export const EXAM = { deliver: "2026-12-23", deadline: "2026-12-27", turnitinOpens: "2026-12-14" };
