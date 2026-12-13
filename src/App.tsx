import { useCallback, useEffect, useState, type JSX } from "react";
import { syncPush } from "./lib/push";
import { Celebration } from "./Celebration";
import { dismissToast, useStore, useToasts } from "./lib/store";
import { Review } from "./screens/Review";
import { Settings } from "./screens/Settings";
import { Status, todayIncomplete } from "./screens/Status";
import { Studio } from "./screens/Studio";
import { Today, type Intent } from "./screens/Today";
import { Icon } from "./ui";

type Tab = "studio" | "oggi" | "ripasso" | "situazione" | "altro";
const TABS: { id: Tab; label: string; icon: () => JSX.Element }[] = [
  { id: "studio", label: "Studio", icon: Icon.fire },
  { id: "oggi", label: "Lezioni", icon: Icon.today },
  { id: "ripasso", label: "Ripasso", icon: Icon.cards },
  { id: "situazione", label: "Situazione", icon: Icon.chart },
  { id: "altro", label: "Altro", icon: Icon.gear },
];

export default function App() {
  const s = useStore();
  // All'apertura si parte da Studio (profilo di studio, 13/12/2026): pezzi corti, ripasso, relazione.
  const [tab, setTab] = useState<Tab>("studio");
  const [studioFull, setStudioFull] = useState(false);
  const onStudioFull = useCallback((f: boolean) => setStudioFull(f), []);
  const [intent, setIntent] = useState<Intent | null>(null);
  const [visit, setVisit] = useState(0);
  const inSession = (tab === "oggi" && s.timer != null) || (tab === "studio" && studioFull);
  // promemoria serali: il server sa se oggi hai già studiato (si aggiorna poco dopo ogni cambiamento)
  useEffect(() => {
    const id = window.setTimeout(() => void syncPush(), 3000);
    return () => window.clearTimeout(id);
  }, [s.log, s.presentations]);
  useEffect(() => {
    const on = () => document.visibilityState === "visible" && void syncPush();
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  const go = (t: Tab, i?: Intent) => {
    setIntent(i ?? null);
    setVisit((v) => v + 1);
    setTab(t);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <main className={`app ${inSession ? "full" : ""}`}>
        {tab === "studio" && <Studio onFull={onStudioFull} />}
        {tab === "oggi" && <Today goTo={go} />}
        {tab === "ripasso" && <Review key={visit} intent={intent} onIntentDone={() => setIntent(null)} />}
        {tab === "situazione" && <Status />}
        {tab === "altro" && <Settings />}
      </main>
      <Toasts />
      <Celebration />
      {!inSession && (
        <div className="tabbar">
          <nav aria-label="Sezioni">
            {TABS.map((t) => (
              <button key={t.id} className={`tab ${tab === t.id ? "on" : ""}`} aria-current={tab === t.id ? "page" : undefined} onClick={() => go(t.id)}>
                <t.icon />
                {t.label}
                {t.id === "situazione" && todayIncomplete(s) && <span className="dot" aria-label="sessione di oggi non finita" />}
              </button>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}

function Toasts() {
  const toasts = useToasts();
  if (toasts.length === 0) return null;
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <button key={t.id} className={`toast ${t.big ? "big" : ""}`} onClick={() => dismissToast(t.id)}>
          {t.text}
        </button>
      ))}
    </div>
  );
}
