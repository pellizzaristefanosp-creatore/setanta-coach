import { useEffect, useMemo, useRef, useState } from "react";
import { BITES, EXAM, PHASES, TERMS, type Bite, type Clip, type Phase, type Quiz, type ReportCase, type Term } from "../data/studio";
import { today as todayISO } from "../lib/dates";
import {
  FIRST_TARGET,
  bitesForToday,
  daysToExam,
  doneToday,
  drillAnswer,
  finishDay,
  forget,
  progress,
  remember,
  reportDone,
  reportForToday,
  reviewPick,
  seededShuffle,
  startDrill,
  termsForToday,
  type Drill,
} from "../lib/studio";
import { getStudio, setStudio, useStudio } from "../lib/studioStore";
import { readSentences, splitSentences, ttsAvailable, unlockSpeech, type Reader } from "../lib/tts";
import { Icon, Progress, beep } from "../ui";

const termById = new Map(TERMS.map((t) => [t.id, t]));
const biteById = new Map(BITES.map((b) => [b.id, b]));

/* ——— Voce ——— */

/* Voce umana (Giuseppe, voce neurale Microsoft) registrata in public/audio/studio; se manca, la voce del telefono. */
let reader: Reader | null = null;
let player: HTMLAudioElement | null = null;
function playFile(url: string, fallback: () => void) {
  hush();
  const a = new Audio(url);
  player = a;
  a.play().catch(() => {
    if (player === a) fallback();
  });
  a.onerror = () => {
    if (player === a) fallback();
  };
}
function speakPhone(text: string) {
  reader = readSentences(splitSentences(text), { rate: 1, onSentence: () => {}, onEnd: () => {} });
}
function sayBite(b: Bite) {
  playFile(`/audio/studio/bite-${b.id}.mp3`, () => speakPhone(b.say));
}
function sayTerm(t: Term) {
  playFile(`/audio/studio/term-${t.id}-it.mp3`, () => speakPhone(`${t.it}. ${t.plain} Il trucco: ${t.trick}`));
}
function sayEn(t: Term) {
  playFile(`/audio/studio/term-${t.id}-en.mp3`, () => {
    if (!ttsAvailable()) return;
    const u = new SpeechSynthesisUtterance(t.en);
    u.lang = "en-GB";
    u.rate = 0.85;
    speechSynthesis.speak(u);
  });
}
function hush() {
  if (player) {
    player.pause();
    player = null;
  }
  reader?.stop();
  reader = null;
  if (ttsAvailable()) speechSynthesis.cancel();
}

/* ——— Pezzi comuni ——— */

function PhaseTag({ phase, criteria }: { phase?: Phase; criteria?: string }) {
  if (!phase) return criteria ? <span className="pill">{criteria.startsWith("parte") ? criteria : `Criteri ${criteria}`}</span> : null;
  return (
    <span className={`ph-tag ph-${phase}`}>
      <span className="ph-dot" aria-hidden="true" />
      {PHASES[phase].name}
      {criteria ? ` · ${criteria}` : ""}
    </span>
  );
}

function ClipPlayer({ clip, phase }: { clip: Clip; phase?: Phase }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [slow, setSlow] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    let raf = 0;
    const loop = () => {
      if (v.currentTime >= clip.to || v.currentTime < clip.from - 0.3) v.currentTime = clip.from;
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      v.currentTime = clip.from;
      v.playbackRate = slow ? Math.min(clip.rate, 0.3) : clip.rate;
      if (!paused) void v.play().catch(() => setPaused(true));
    };
    if (v.readyState >= 1) start();
    else v.addEventListener("loadedmetadata", start, { once: true });
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [clip, slow, paused]);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };
  return (
    <div className={`clip ${phase ? `ph-${phase}` : ""}`}>
      <video ref={ref} src={clip.src} poster={clip.poster} muted playsInline preload="auto" onClick={toggle} aria-label="Video del gesto" />
      <div className="clip-bar">
        <button className="btn sm" onClick={toggle}>
          {paused ? <Icon.play /> : <Icon.pause />}
          {paused ? "Avvia" : "Ferma"}
        </button>
        <button className={`btn sm ${slow ? "field" : ""}`} onClick={() => setSlow((x) => !x)}>
          {slow ? "Rallentatore: sì" : "Rallentatore"}
        </button>
      </div>
    </div>
  );
}

/** Prima lo dici a voce, poi vedi la risposta. */
function SayFirst({ seconds = 5, label, onReady }: { seconds?: number; label: string; onReady: () => void }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (left <= 0) return;
    const id = window.setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);
  return (
    <div className="stack">
      <p className="say-first">🗣️ Dilla ad alta voce, con parole tue.</p>
      <div className="timer-bar" aria-hidden="true">
        <span style={{ width: `${((seconds - left) / seconds) * 100}%` }} />
      </div>
      <button className="btn primary block" onClick={onReady}>
        {left > 0 ? `${label} (${left})` : label}
      </button>
    </div>
  );
}

function QuizCard({ quiz, seed, onDone }: { quiz: Quiz; seed: string; onDone: (right: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  const order = useMemo(() => seededShuffle([0, 1, 2, 3], seed), [seed]);
  return (
    <div className="card stack">
      <h2>{quiz.q}</h2>
      {!open ? (
        <SayFirst label="Mostra le 4 risposte" onReady={() => setOpen(true)} />
      ) : (
        <>
          <div className="stack">
            {order.map((i, k) => {
              const cls = pick === null ? "" : i === quiz.answer ? "right" : i === pick ? "wrong" : "";
              return (
                <button key={i} className={`btn option ${cls}`} disabled={pick !== null} onClick={() => setPick(i)}>
                  <span className="letter">{"ABCD"[k]}</span>
                  {quiz.options[i]}
                </button>
              );
            })}
          </div>
          {pick !== null && (
            <>
              <p className={pick === quiz.answer ? "fb ok" : "fb no"}>
                {pick === quiz.answer ? "Giusto. " : "Non ancora: tornerà presto. "}
                {quiz.why}
              </p>
              <button className="btn primary block" onClick={() => onDone(pick === quiz.answer)}>
                Avanti
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}

function TermCard({ term, onNext, nextLabel = "Ho capito, interrogami" }: { term: Term; onNext?: () => void; nextLabel?: string }) {
  return (
    <div className={`card stack term ${term.phase ? `ph-${term.phase}` : ""}`}>
      <div className="spread">
        <PhaseTag phase={term.phase} criteria={term.criteria} />
        <span className="tiny">Lezione {term.lesson}</span>
      </div>
      <div>
        <div className="term-en">{term.en}</div>
        <div className="row small muted">
          si legge «{term.say}»
          <button className="link-btn" onClick={() => sayEn(term)} aria-label={`Ascolta ${term.en}`}>
            🔊 ascolta
          </button>
        </div>
        <div className="term-it">= {term.it}</div>
      </div>
      <dl className="term-dl">
        <dt>Detto facile</dt>
        <dd>{term.plain}</dd>
        <dt>🧠 Il trucco per ricordarla</dt>
        <dd>{term.trick}</dd>
        <dt>🎯 Perché ti serve</dt>
        <dd>{term.why}</dd>
      </dl>
      <button className="btn sm" onClick={() => sayTerm(term)}>
        <Icon.headphones /> Fammela sentire
      </button>
      {onNext && (
        <button className="btn primary block" onClick={onNext}>
          {nextLabel}
        </button>
      )}
    </div>
  );
}

/** Ricordare una parola: a volte dall'inglese all'italiano, a volte al contrario. */
function RecallTerm({ term, flip, onDone }: { term: Term; flip: boolean; onDone: (right: boolean) => void }) {
  const [shown, setShown] = useState(false);
  return (
    <div className={`card stack term ${term.phase ? `ph-${term.phase}` : ""}`}>
      <PhaseTag phase={term.phase} criteria={term.criteria} />
      <h2>{flip ? `Come si dice in inglese «${term.it}»?` : `Cosa vuol dire «${term.en}»? E perché ti serve?`}</h2>
      {!shown ? (
        <SayFirst seconds={4} label="Mostra la risposta" onReady={() => setShown(true)} />
      ) : (
        <>
          <div className="answer-box">
            <div className="term-en">{term.en}</div>
            <div className="term-it">= {term.it}</div>
            <p className="small">{term.plain}</p>
            <p className="small muted">🧠 {term.trick}</p>
          </div>
          <div className="grid2">
            <button className="btn danger" onClick={() => onDone(false)}>
              Non ancora
            </button>
            <button className="btn field" onClick={() => onDone(true)}>
              Lo sapevo
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Mime({ text, onDone }: { text: string; onDone: () => void }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (left === null) return;
    if (left <= 0) {
      beep();
      return;
    }
    const id = window.setTimeout(() => setLeft((x) => (x ?? 1) - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);
  return (
    <div className="card stack">
      <span className="listen-label">🧍 In piedi · 10 secondi</span>
      <h2>{text}</h2>
      <p className="tiny">Rifarlo col corpo lo fissa meglio che guardarlo e basta.</p>
      {left === null ? (
        <button className="btn primary block" onClick={() => setLeft(10)}>
          Via, mimo
        </button>
      ) : left > 0 ? (
        <div className="mime-count num" aria-live="polite">
          {left}
        </div>
      ) : (
        <button className="btn primary block" onClick={onDone}>
          Fatto, avanti
        </button>
      )}
      {left === null && (
        <button className="link-btn" onClick={onDone}>
          Ora non posso alzarmi
        </button>
      )}
    </div>
  );
}

function BiteView({ bite, onDone }: { bite: Bite; onDone: (right: boolean) => void }) {
  const [stage, setStage] = useState<"watch" | "mime" | "quiz">("watch");
  const [showText, setShowText] = useState(false);
  useEffect(() => {
    sayBite(bite);
    return hush;
  }, [bite]);
  return (
    <div className="stack">
      <div className="spread">
        <h1 className="step-title">{bite.title}</h1>
        <PhaseTag phase={bite.phase} criteria={bite.criteria} />
      </div>
      {stage === "watch" && (
        <>
          <ClipPlayer clip={bite.clip} phase={bite.phase} />
          <div className="card soft look">
            <b>👁️ Guarda solo questo:</b> {bite.look}
          </div>
          <div className="card stack">
            <div className="spread">
              <span className="listen-label">
                <Icon.headphones /> Ascolta
              </span>
              <button className="btn sm" onClick={() => sayBite(bite)}>
                Di nuovo
              </button>
            </div>
            <p>
              <b>A cosa serve:</b> {bite.purpose}
            </p>
            {bite.terms.length > 0 && (
              <div className="chips">
                {bite.terms.map((id) => {
                  const t = termById.get(id);
                  return t ? (
                    <span key={id} className="chip">
                      <b>{t.en}</b> = {t.it}
                    </span>
                  ) : null;
                })}
              </div>
            )}
            <button className="link-btn" onClick={() => setShowText((x) => !x)}>
              {showText ? "Nascondi il testo" : "Leggi il testo"}
            </button>
            {showText && <p className="small muted">{bite.say}</p>}
          </div>
          <button
            className="btn primary block"
            onClick={() => {
              hush();
              setStage("mime");
            }}
          >
            Ho visto, avanti
          </button>
        </>
      )}
      {stage === "mime" && <Mime text={bite.mime} onDone={() => setStage("quiz")} />}
      {stage === "quiz" && <QuizCard quiz={bite.quiz} seed={bite.id} onDone={onDone} />}
    </div>
  );
}

/* ——— Mini-relazione ——— */

const ROW_TITLES = ["1 · Fase e criterio", "2 · Perché succede (cause)", "3 · Correzione: esercizio, numeri, cue"] as const;

function ReportView({ rc, level, onDone }: { rc: ReportCase; level: 1 | 2 | 3; onDone: (clean: boolean) => void }) {
  const rows = [rc.row1, rc.row2, rc.row3];
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [checked, setChecked] = useState(false);
  const [clean, setClean] = useState(true);
  const row = rows[step];
  const options = useMemo(() => (row ? seededShuffle([row.right, ...row.wrong], `${rc.id}-${step}`) : []), [row, rc.id, step]);
  const next = (ok: boolean) => {
    if (!ok) setClean(false);
    setPick(null);
    setText("");
    setChecked(false);
    setStep((s) => s + 1);
  };
  return (
    <div className="stack">
      <div className="spread">
        <h1 className="step-title">Mini-relazione</h1>
        <span className="pill">Aiuto: {level === 1 ? "pieno" : level === 2 ? "metà" : "niente"}</span>
      </div>
      <ClipPlayer clip={rc.clip} phase={rc.phase} />
      <div className="card soft">
        <b>Nel video dell'atleta:</b> {rc.seen}
        <div className="tiny">Sopra vedi com'è giusto. Tu scrivi cosa non va.</div>
      </div>
      {rows.map((r, i) =>
        i < step ? (
          <div key={i} className="card report-row done">
            <div className="tiny">{ROW_TITLES[i]}</div>
            {r.right}
          </div>
        ) : null,
      )}
      {row && (
        <div className="card stack">
          <h2>{ROW_TITLES[step]}</h2>
          {level === 1 && <p className="small muted">💡 {row.hint}</p>}
          {level < 3 ? (
            <>
              {options.map((o) => (
                <button key={o} className={`btn option ${pick === null ? "" : o === row.right ? "right" : o === pick ? "wrong" : ""}`} disabled={pick !== null} onClick={() => setPick(o)}>
                  {o}
                </button>
              ))}
              {pick !== null && (
                <button className="btn primary block" onClick={() => next(pick === row.right)}>
                  {pick === row.right ? "Giusto, avanti" : "Ok, avanti"}
                </button>
              )}
            </>
          ) : (
            <>
              <textarea className="report-text" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Scrivila con parole tue…" />
              {!checked ? (
                <button className="btn primary block" disabled={text.trim().length < 3} onClick={() => setChecked(true)}>
                  Confronta
                </button>
              ) : (
                <>
                  <div className="answer-box small">
                    <b>Modello:</b> {row.right}
                  </div>
                  <div className="grid2">
                    <button className="btn danger" onClick={() => next(false)}>
                      Mi mancava qualcosa
                    </button>
                    <button className="btn field" onClick={() => next(true)}>
                      Ce l'avevo
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}
      {!row && (
        <div className="card stack">
          <h2>Così diventa un pezzo di relazione</h2>
          <p className="small">
            <b>Area:</b> {rc.row1.right}. <b>Cosa si vede:</b> {rc.seen} <b>Possibili cause:</b> {rc.row2.right}. <b>Correttivo:</b> {rc.row3.right}.
          </p>
          <p className="tiny">All'esame riscrivilo con parole tue: Turnitin controlla il plagio, e scriverlo tu lo fa restare in testa.</p>
          <button className="btn primary block" onClick={() => onDone(clean)}>
            Fatto
          </button>
        </div>
      )}
    </div>
  );
}

/* ——— La sessione di oggi ——— */

type Step =
  | { kind: "review"; id: string }
  | { kind: "learn"; term: string }
  | { kind: "drill" }
  | { kind: "bite"; id: string }
  | { kind: "report" };

function buildSteps(today: string, extra: boolean): Step[] {
  const s = getStudio();
  const steps: Step[] = reviewPick(s, today).map((id) => ({ kind: "review", id }));
  if (!extra) {
    const terms = termsForToday(s, today).filter((id) => (s.items[`t:${id}`]?.last ?? "") !== today);
    terms.forEach((term) => steps.push({ kind: "learn", term }));
    if (terms.length) steps.push({ kind: "drill" });
    bitesForToday(s, today)
      .filter((id) => s.items[`q:${id}`]?.last !== today)
      .forEach((id) => steps.push({ kind: "bite", id }));
  }
  steps.push({ kind: "report" });
  return steps;
}

const STEP_LABEL: Record<Step["kind"], string> = {
  review: "Ripasso",
  learn: "Parola nuova",
  drill: "Ripeti le parole",
  bite: "Pezzo",
  report: "Mini-relazione",
};

function Session({ extra, onExit }: { extra: boolean; onExit: () => void }) {
  const today = todayISO();
  const [steps] = useState(() => buildSteps(today, extra));
  const [i, setI] = useState(0);
  const studio = useStudio();
  const learnIds = useMemo(() => steps.flatMap((x) => (x.kind === "learn" ? [x.term] : [])), [steps]);
  const [drill, setDrill] = useState<Drill>(() => startDrill(learnIds, () => FIRST_TARGET));
  const step = steps[i];
  const next = () => {
    hush();
    window.scrollTo(0, 0);
    setI((x) => x + 1);
  };
  useEffect(() => {
    if (!step) setStudio((s) => finishDay(s, today));
  }, [step, today]);

  const reviewAnswer = (id: string, right: boolean) => {
    setStudio((s) => (right ? remember(s, id, today) : forget(s, id, today)));
    next();
  };

  let body = null;
  if (!step) {
    const p = progress(getStudio());
    body = (
      <div className="card stack center done-card">
        <div className="big-check">✓</div>
        <h1 className="page-title">Fatto per oggi</h1>
        <p>Power clean: {p.total}% consolidato.</p>
        <p className="small muted">Domani ritrovi le cose di oggi nel ripasso: è lì che si fissano. Dormire dopo aver studiato aiuta a ricordare.</p>
        <button className="btn primary block" onClick={onExit}>
          Chiudi
        </button>
      </div>
    );
  } else if (step.kind === "review") {
    const [type, id] = step.id.split(":") as ["t" | "q", string];
    if (type === "t") {
      const t = termById.get(id);
      body = t ? <RecallTerm key={step.id} term={t} flip={i % 2 === 1} onDone={(r) => reviewAnswer(step.id, r)} /> : null;
    } else {
      const b = biteById.get(id);
      body = b ? (
        <div className="stack" key={step.id}>
          <PhaseTag phase={b.phase} criteria={b.criteria} />
          <QuizCard quiz={b.quiz} seed={`${b.id}-${today}`} onDone={(r) => reviewAnswer(step.id, r)} />
        </div>
      ) : null;
    }
    body ??= (
      <button className="btn primary block" onClick={next}>
        Avanti
      </button>
    );
  } else if (step.kind === "learn") {
    const t = termById.get(step.term)!;
    body = (
      <TermCard
        key={t.id}
        term={t}
        onNext={() => {
          setStudio((s) => ({ ...s, terms: { ...s.terms, [t.id]: s.terms[t.id] ?? today } }));
          next();
        }}
        nextLabel={learnIds.indexOf(t.id) === learnIds.length - 1 ? "Ho capito, interrogami" : "Ho capito, la prossima"}
      />
    );
  } else if (step.kind === "drill") {
    const head = drill.queue[0];
    const t = head ? termById.get(head) : undefined;
    if (!t) {
      body = (
        <div className="card stack center">
          <h2>Le 3 parole di oggi: 3 volte giuste ognuna ✓</h2>
          <p className="small muted">Ripetute con altre in mezzo: così entrano davvero.</p>
          <button className="btn primary block" onClick={next}>
            Avanti
          </button>
        </div>
      );
    } else {
      const done = Object.values(drill.hits).reduce((a, b) => a + b, 0);
      const total = learnIds.length * FIRST_TARGET;
      body = (
        <div className="stack">
          <div className="spread small muted">
            <span>Ripeti finché ognuna è giusta 3 volte</span>
            <span className="num">
              {done}/{total}
            </span>
          </div>
          <Progress value={done} max={total} size="thin" />
          <RecallTerm
            key={`${t.id}-${done}-${drill.queue.length}`}
            term={t}
            flip={(drill.hits[t.id] ?? 0) % 2 === 1}
            onDone={(r) => {
              const d = drillAnswer(drill, r);
              setDrill(d);
              if (r && !d.queue.includes(t.id)) setStudio((s) => remember(s, `t:${t.id}`, today));
              if (!r) setStudio((s) => ({ ...s, items: { ...s.items, [`t:${t.id}`]: { ...(s.items[`t:${t.id}`] ?? { days: 0, last: null, due: today }), lapses: (s.items[`t:${t.id}`]?.lapses ?? 0) + 1 } } }));
            }}
          />
        </div>
      );
    }
  } else if (step.kind === "bite") {
    const b = biteById.get(step.id)!;
    body = (
      <BiteView
        key={b.id}
        bite={b}
        onDone={(r) => {
          setStudio((s) => {
            const seen = { ...s, bites: { ...s.bites, [b.id]: s.bites[b.id] ?? today } };
            return r ? remember(seen, `q:${b.id}`, today) : forget(seen, `q:${b.id}`, today);
          });
          next();
        }}
      />
    );
  } else {
    const rc = reportForToday(studio);
    body = (
      <ReportView
        key={`${rc.id}-${studio.reports.done}`}
        rc={rc}
        level={studio.reports.level}
        onDone={(clean) => {
          setStudio((s) => reportDone(s, clean));
          next();
        }}
      />
    );
  }

  return (
    <div className="stack studio">
      <div className="session-head">
        <button
          className="icon-btn"
          aria-label="Esci"
          onClick={() => {
            hush();
            onExit();
          }}
        >
          <Icon.close />
        </button>
        <div className="grow">
          <div className="tiny">{step ? `${STEP_LABEL[step.kind]} · ${i + 1} di ${steps.length}` : "Finito"}</div>
          <Progress value={Math.min(i, steps.length)} max={steps.length} size="thin" />
        </div>
      </div>
      {body}
    </div>
  );
}

/* ——— Pagina ——— */

function Bars() {
  const s = useStudio();
  const p = progress(s);
  return (
    <div className="card stack">
      <div className="spread">
        <h2>Power clean: quanto hai capito</h2>
        <span className="big-pct num">{p.total}%</span>
      </div>
      <Progress value={p.total} max={100} size="big" />
      {(["blu", "arancio", "verde"] as Phase[]).map((ph) => (
        <div key={ph} className={`ph-bar ph-${ph}`}>
          <div className="spread small">
            <span>
              <span className="ph-dot" aria-hidden="true" /> <b>{PHASES[ph].name}</b> · {PHASES[ph].parts} ({PHASES[ph].criteria})
            </span>
            <span className="num">{p[ph]}%</span>
          </div>
          <div className="ph-track">
            <span style={{ width: `${p[ph]}%` }} />
          </div>
        </div>
      ))}
      <p className="tiny">Conta solo quello che hai ricordato in 2 giorni diversi: è il segno che è entrato davvero.</p>
    </div>
  );
}

function Glossary({ onClose }: { onClose: () => void }) {
  const s = useStudio();
  const [open, setOpen] = useState<string | null>(null);
  const known = TERMS.filter((t) => s.terms[t.id]);
  const term = open ? termById.get(open) : undefined;
  return (
    <div className="stack studio">
      <div className="session-head">
        <button className="icon-btn" aria-label="Indietro" onClick={onClose}>
          <Icon.close />
        </button>
        <h1 className="page-title">Le tue parole</h1>
      </div>
      {term && <TermCard term={term} onNext={() => setOpen(null)} nextLabel="Chiudi" />}
      {known.length === 0 && <p className="muted">Le parole arrivano qui man mano che le impari: 3 al giorno.</p>}
      <div className="stack">
        {known.map((t) => {
          const days = s.items[`t:${t.id}`]?.days ?? 0;
          return (
            <button key={t.id} className={`btn option gloss ${t.phase ? `ph-${t.phase}` : ""}`} onClick={() => setOpen(t.id)}>
              <span className="ph-dot" aria-hidden="true" />
              <span className="grow">
                <b>{t.en}</b> = {t.it}
              </span>
              <span className="tiny">{days >= 2 ? "✓ fissata" : `${days}/2 giorni`}</span>
            </button>
          );
        })}
      </div>
      <p className="tiny">Ancora da imparare: {TERMS.length - known.length}.</p>
    </div>
  );
}

function BiteList({ onClose }: { onClose: () => void }) {
  const s = useStudio();
  const [open, setOpen] = useState<string | null>(null);
  const b = open ? biteById.get(open) : undefined;
  if (b)
    return (
      <div className="stack studio">
        <div className="session-head">
          <button
            className="icon-btn"
            aria-label="Indietro"
            onClick={() => {
              hush();
              setOpen(null);
            }}
          >
            <Icon.close />
          </button>
          <div className="tiny">Rivedi il pezzo</div>
        </div>
        <BiteView
          bite={b}
          onDone={(r) => {
            const today = todayISO();
            setStudio((x) => (r ? remember(x, `q:${b.id}`, today) : forget(x, `q:${b.id}`, today)));
            setOpen(null);
          }}
        />
      </div>
    );
  return (
    <div className="stack studio">
      <div className="session-head">
        <button className="icon-btn" aria-label="Indietro" onClick={onClose}>
          <Icon.close />
        </button>
        <h1 className="page-title">I pezzi del power clean</h1>
      </div>
      {BITES.map((x) => (
        <button key={x.id} className={`btn option gloss ${x.phase ? `ph-${x.phase}` : ""}`} onClick={() => setOpen(x.id)}>
          <span className="ph-dot" aria-hidden="true" />
          <span className="grow">{x.title}</span>
          <span className="tiny">{s.bites[x.id] ? "visto" : "nuovo"}</span>
        </button>
      ))}
    </div>
  );
}

export function Studio({ onFull }: { onFull: (full: boolean) => void }) {
  const s = useStudio();
  const today = todayISO();
  const [view, setView] = useState<"home" | "session" | "extra" | "words" | "bites">("home");
  useEffect(() => {
    onFull(view === "session" || view === "extra");
  }, [view, onFull]);
  const go = (v: typeof view) => {
    unlockSpeech();
    window.scrollTo(0, 0);
    setView(v);
  };

  if (view === "session" || view === "extra") return <Session extra={view === "extra"} onExit={() => setView("home")} />;
  if (view === "words") return <Glossary onClose={() => setView("home")} />;
  if (view === "bites") return <BiteList onClose={() => setView("home")} />;

  const left = daysToExam(today);
  const done = doneToday(s, today);
  const nTerms = termsForToday(s, today).filter((id) => s.items[`t:${id}`]?.last !== today).length;
  const nBites = bitesForToday(s, today).filter((id) => s.items[`q:${id}`]?.last !== today).length;
  const nReview = reviewPick(s, today).length;

  return (
    <div className="stack studio">
      <h1 className="page-title">Studio</h1>
      <div className={`countdown ${left.deliver <= 3 ? "hot" : ""}`}>
        {left.deliver > 0 ? (
          <>
            <span className="cd-num num">{left.deliver}</span>
            <span>
              giorni alla consegna
              <br />
              <span className="small">del 23/12 · scadenza vera 27/12 alle 23:59</span>
            </span>
          </>
        ) : left.deadline >= 0 ? (
          <span>
            <b>Consegna oggi o entro il 27/12 alle 23:59.</b>
          </span>
        ) : (
          <span>Esame consegnato. Il ripasso continua per le prossime lezioni.</span>
        )}
      </div>
      {today < EXAM.turnitinOpens && <p className="tiny">Turnitin apre il 14/12.</p>}

      <div className="card stack">
        <h2>{done ? "Oggi hai finito ✓" : "Lo studio di oggi"}</h2>
        <ul className="today-plan">
          {done && <li>🔁 Se vuoi ripetere ancora: è proprio la ripetizione che fissa le cose.</li>}
          {!done && nReview > 0 && <li>🔁 {nReview} domande vecchie</li>}
          {!done && nTerms > 0 && <li>🇬🇧 {nTerms} parole nuove, ripetute finché le sai</li>}
          {!done && nBites > 0 && <li>🎬 {nBites} pezzi da 1–2 minuti, con il video e la voce</li>}
          {!done && <li>✍️ 1 mini-relazione</li>}
        </ul>
        {!done ? (
          <button className="btn primary huge block" onClick={() => go("session")}>
            Inizia · circa 15 minuti
          </button>
        ) : (
          <button className="btn field block" onClick={() => go("extra")}>
            Ripeti ancora: 5 domande + 1 relazione
          </button>
        )}
        <p className="tiny">Prima rispondi a voce, poi guardi: ricordare da solo fissa più che rileggere.</p>
      </div>

      <Bars />

      <div className="grid2">
        <button className="btn" onClick={() => go("words")}>
          🇬🇧 Le tue parole
        </button>
        <button className="btn" onClick={() => go("bites")}>
          🎬 Tutti i pezzi
        </button>
      </div>
      <div className="card soft small">
        <b>Il tiro da fuori area:</b> <span className="ph-inline ph-blu">blu</span> rincorsa (criteri 1–9) →{" "}
        <span className="ph-inline ph-arancio">arancio</span> colpo secco (10–21) → <span className="ph-inline ph-verde">verde</span> atterraggio (22–30).
      </div>
    </div>
  );
}
