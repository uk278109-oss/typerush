import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Play, Trophy, Timer, Target, Zap } from "lucide-react";
import { passages, modes } from "../data/passages";
import { calculateResult } from "../lib/scoring";
import { playSound } from "../lib/sounds";

export default function TypingGame({ onResult, durationDefault = 60, challenge = null }) {
  const [duration, setDuration] = useState(durationDefault);
  const [passageIndex, setPassageIndex] = useState(0);
  const target = useMemo(() => passages[passageIndex], [passageIndex]);
  const [typed, setTyped] = useState("");
  const [timeLeft, setTimeLeft] = useState(durationDefault);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const inputRef = useRef(null);
  const resultSent = useRef(false);
  const elapsed = duration - timeLeft;
  const stats = calculateResult(typed, target, Math.max(elapsed, 1));
  const progress = Math.min(100, (typed.length / target.length) * 100);

  useEffect(() => { setTimeLeft(duration); resultSent.current = false; }, [duration]);

  useEffect(() => {
    if (finished && !resultSent.current) {
      resultSent.current = true;
      onResult?.(stats);
      playSound("finish");
    }
  }, [finished]);

  useEffect(() => {
    if (!running || finished) return;
    const timer = setInterval(() => {
      setTimeLeft(value => {
        if (value <= 1) {
          clearInterval(timer);
          setRunning(false);
          setFinished(true);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, finished]);

  useEffect(() => {
    if (typed.length >= target.length && typed.length > 0) {
      setRunning(false);
      setFinished(true);
    }
  }, [typed, target.length]);

  function reset(nextPassage = false) {
    setTyped("");
    setRunning(false);
    setFinished(false);
    resultSent.current = false;
    setTimeLeft(duration);
    playSound("click");
    if (nextPassage) setPassageIndex(i => (i + 1) % passages.length);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function handleChange(event) {
    if (finished) return;
    if (!running && event.target.value.length) { setRunning(true); playSound("start"); }
    const nextValue = event.target.value.slice(0, target.length);
    if (nextValue.length > typed.length) playSound(nextValue[nextValue.length - 1] === target[typed.length] ? "correct" : "wrong");
    setTyped(nextValue);
  }

  return (
    <section className="game-panel">
      <div className="game-topline">
        <div>
          <div className="eyebrow">SOLO PRACTICE</div>
          <h2>Find your rhythm.</h2>
          <p className="muted">Type the passage below. Accuracy first, speed follows.</p>
        </div>
        <div className="timer-pill"><Timer size={16}/><strong>{timeLeft}s</strong></div>
      </div>

      {!challenge && <div className="mode-row">
        {modes.map(mode => <button key={mode.value} className={`mode-chip ${duration === mode.value ? "selected" : ""}`}
          onClick={() => { setDuration(mode.value); reset(); }}>{mode.label}</button>)}
      </div>}
      {challenge && <div className="inline-note">Mission target: {challenge.wpm} WPM · {challenge.accuracy}% minimum accuracy · {challenge.duration} seconds. XP is awarded only if both targets are reached.</div>}

      <div className="passage" onClick={() => inputRef.current?.focus()}>
        {target.split("").map((char, i) => {
          let cls = "pending";
          if (i < typed.length) cls = typed[i] === char ? "correct" : "wrong";
          if (i === typed.length && !finished) cls += " cursor";
          return <span className={cls} key={`${passageIndex}-${i}`}>{char}</span>;
        })}
      </div>

      <textarea
        ref={inputRef}
        className="typing-input"
        value={typed}
        onChange={handleChange}
        onPaste={e => e.preventDefault()}
        disabled={finished}
        placeholder={finished ? "Challenge completed. Start again!" : "Start typing here…"}
        spellCheck="false"
        autoCapitalize="off"
        autoCorrect="off"
      />

      <div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }}/></div>

      <div className="stats-grid">
        <Stat icon={<Zap size={17}/>} label="WPM" value={stats.wpm}/>
        <Stat icon={<Target size={17}/>} label="ACCURACY" value={`${stats.accuracy}%`}/>
        <Stat icon={<Trophy size={17}/>} label="CORRECT" value={stats.correct}/>
      </div>

      {finished && <div className="result-banner">
        <Trophy size={20}/>
        <div><strong>Challenge complete!</strong><span>{stats.wpm} WPM · {stats.accuracy}% accuracy</span></div>
      </div>}

      <div className="game-actions">
        <button className="primary-btn" onClick={() => reset(true)}><Play size={16}/> New passage</button>
        <button className="secondary-btn" onClick={() => reset()}><RotateCcw size={16}/> Restart</button>
      </div>
    </section>
  );
}

function Stat({ icon, label, value }) {
  return <div className="stat-card"><div className="stat-icon">{icon}</div><div><div className="stat-label">{label}</div><div className="stat-value">{value}</div></div></div>;
}