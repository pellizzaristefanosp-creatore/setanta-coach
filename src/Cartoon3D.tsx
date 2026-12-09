import { useEffect, useRef, useState, type RefObject } from "react";
import { lineAt, type AudioPart } from "./lib/audio";
import { Cartoon } from "./Cartoon";

type Scene = { update: (s: import("./three/talkScene").TalkState) => void; resize: () => void; dispose: () => void };

/**
 * Cartone 3D della lezione (dalla lezione 7): il Prof e Ste in palestra, gli stessi pupazzi dei video 3D.
 * Chi parla muove bocca e mani e la camera si avvicina a lui; la frase va nel fumetto, i punti chiave nel cartello.
 * Se il telefono non disegna in 3D, resta il cartone di prima.
 */
export function Cartoon3D(props: { audioRef: RefObject<HTMLAudioElement | null>; audio: AudioPart; keyPoints: string[]; analogy: string; title: string }) {
  const { audioRef, audio, keyPoints, analogy, title } = props;
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const scene = useRef<Scene | null>(null);
  const [failed, setFailed] = useState(false);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    let alive = true;
    import("./three/talkScene")
      .then((m) => {
        if (!alive || !canvas.current) return;
        try {
          scene.current = m.createTalkScene(canvas.current);
        } catch {
          setFailed(true);
        }
      })
      .catch(() => setFailed(true));
    const onResize = () => scene.current?.resize();
    window.addEventListener("resize", onResize);
    return () => {
      alive = false;
      window.removeEventListener("resize", onResize);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  // il disegno segue l'audio a ogni fotogramma
  const live = useRef({ audio, t: 0 });
  live.current.audio = audio;
  useEffect(() => {
    let raf = 0, clock = 0, last = performance.now();
    const tick = (now: number) => {
      const a = audioRef.current, au = live.current.audio;
      clock += (now - last) / 1000;
      last = now;
      const time = a?.currentTime ?? 0, isPlaying = !!a && !a.paused && !a.ended;
      setT(time);
      setPlaying(isPlaying);
      const i = lineAt(au.lines, time), line = au.lines[i], next = au.lines[i + 1];
      const lineEnd = next ? next.start : au.duration;
      const win = Math.max(0.6, lineEnd - (line?.start ?? 0) - (next && line?.who === "M" && line.text.trim().endsWith("?") ? 1.2 : 0.35));
      const talking = isPlaying && !!line && time - line.start < win;
      const mouth = talking ? Math.max(0, 0.35 + 0.35 * Math.sin(clock * 17) + 0.3 * Math.sin(clock * 7.3 + 1)) : 0;
      scene.current?.update({ t: clock, who: line?.who === "L" ? "L" : "M", talking, mouth, sinceLine: line ? time - line.start : 9, playing: isPlaying });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [audioRef]);

  if (failed) return <Cartoon {...props} />;

  const i = lineAt(audio.lines, t), line = audio.lines[i], who = line?.who ?? "M";
  const progress = audio.duration ? t / audio.duration : 0;
  const shownPoints = Math.min(keyPoints.length, Math.floor(progress * (keyPoints.length + 1)));
  const ended = audio.duration > 0 && t >= audio.duration - 0.3;

  return (
    <div className="cartoon cartoon-3d" aria-label={`Cartone 3D: ${title}`}>
      <div className="stage-3d">
        <canvas ref={canvas} className="canvas-3d" aria-hidden="true" />
        {shownPoints > 0 && !ended && (
          <div key={`kp${shownPoints}`} className="sign-3d sign-in">{keyPoints[shownPoints - 1]}</div>
        )}
        {!playing && !ended && t < 0.2 && <div className="hint-3d">Il Prof e Ste ti aspettano: premi Ascolta</div>}
      </div>
      <div className="cartoon-caption">
        {line && !ended && (
          <div key={i} className={`bubble ${who === "M" ? "left" : "right"}`}>
            <b>{who === "M" ? "Prof" : "Ste"}</b> {line.text.replace(/\[[^\]]*\]\s*/g, "").replace(/\bLuca\b/g, "Ste").replace(/\bMarco\b/g, "Prof")}
          </div>
        )}
        {ended && <div className="bubble center pop">⚽ {analogy}</div>}
      </div>
    </div>
  );
}
