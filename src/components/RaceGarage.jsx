import { useEffect, useRef, useState } from "react";
import { CarFront, Upload, Volume2, RotateCcw, Flag, Gauge } from "lucide-react";

const WORDS = ["speed", "focus", "keyboard", "engine", "power", "future", "winner", "turbo", "drive", "perfect", "challenge", "accuracy", "victory", "velocity", "skill", "master", "race", "boost", "finish", "champion", "control", "fast", "precision", "track", "legend"];
const KEYS = { car: "keyhit-race-car", engine: "keyhit-race-engine", acceleration: "keyhit-race-acceleration", start: "keyhit-race-start", wrong: "keyhit-race-wrong", finish: "keyhit-race-finish" };

function readFile(file, type) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve("");
    if (type === "image" && !file.type.startsWith("image/png")) return reject(new Error("Please upload a PNG image."));
    if (type === "audio" && !["audio/mpeg", "audio/wav", "audio/x-wav", "audio/ogg"].includes(file.type)) return reject(new Error("Use MP3, WAV or OGG audio."));
    if (file.size > (type === "image" ? 1 : 0.45) * 1024 * 1024) return reject(new Error("File is too large. Please use a smaller file."));
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function RaceGarage() {
  const [car, setCar] = useState(() => localStorage.getItem(KEYS.car) || "");
  const [sounds, setSounds] = useState(() => Object.fromEntries(["engine", "acceleration", "start", "wrong", "finish"].map(k => [k, localStorage.getItem(KEYS[k]) || ""])));
  const [wordIndex, setWordIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [distance, setDistance] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState("");
  const [soundOn, setSoundOn] = useState(true);
  const inputRef = useRef(null);
  const engineRef = useRef(null);
  const currentWord = WORDS[wordIndex % WORDS.length];
  const progress = Math.min(100, distance / WORDS.length * 100);
  const wpm = elapsed > 0 ? Math.round((wordIndex / 5) / (elapsed / 60000)) : 0;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setElapsed(Date.now() - startedAt), 100);
    return () => window.clearInterval(id);
  }, [running, startedAt]);

  function play(key) {
    if (!soundOn || !sounds[key]) return;
    const audio = new Audio(sounds[key]);
    audio.volume = 0.8;
    audio.play().catch(() => {});
  }

  useEffect(() => {
    if (running && soundOn && sounds.engine) {
      const audio = new Audio(sounds.engine);
      audio.loop = true; audio.volume = 0.35; engineRef.current = audio;
      audio.play().catch(() => {});
      return () => { audio.pause(); engineRef.current = null; };
    }
    if (engineRef.current) { engineRef.current.pause(); engineRef.current = null; }
  }, [running, soundOn, sounds.engine]);

  function start() {
    setWordIndex(0); setTyped(""); setDistance(0); setElapsed(0); setFinished(false);
    setStartedAt(Date.now()); setRunning(true); play("start");
    window.setTimeout(() => inputRef.current?.focus(), 30);
  }

  function handleChange(value) {
    if (!running || finished) return;
    setTyped(value);
    if (value.toLowerCase() === currentWord) {
      const next = wordIndex + 1;
      setWordIndex(next); setDistance(next); setTyped(""); play("acceleration");
      if (next >= WORDS.length) {
        setRunning(false); setFinished(true); play("finish");
      }
    } else if (value.length >= currentWord.length && !currentWord.startsWith(value.toLowerCase())) {
      play("wrong");
    }
  }

  async function uploadCar(file) {
    try { const data = await readFile(file, "image"); setCar(data); localStorage.setItem(KEYS.car, data); setError(""); }
    catch (e) { setError(e.message); }
  }
  async function uploadSound(key, file) {
    try { const data = await readFile(file, "audio"); setSounds(s => ({ ...s, [key]: data })); localStorage.setItem(KEYS[key], data); setError(""); }
    catch (e) { setError(e.message); }
  }

  return <section className="kh-race-wrap">
    <div className="kh-race-toolbar">
      <div><span className="kh-race-eyebrow">RISEUP ARCADE</span><h2>Typing Race</h2><p>Type each word to drive your car toward the finish line.</p></div>
      <button className="kh-quiet-btn" onClick={() => setSoundOn(v => !v)}><Volume2 size={16}/>{soundOn ? "Sound on" : "Sound off"}</button>
    </div>
    <div className="kh-track">
      <div className="kh-track-top"><span><Flag size={15}/> FINISH LINE</span><b>{Math.round(progress)}%</b></div>
      <div className="kh-track-lanes"><div className="kh-lane"><div className="kh-car-sprite" style={{ left: `${Math.max(1, progress)}%` }}>{car ? <img src={car} alt="Your uploaded race car"/> : <CarFront size={42}/>}</div></div><div className="kh-finish-mark"/></div>
      <div className="kh-track-bottom"><span>START</span><span>FINISH</span></div>
    </div>
    <div className="kh-race-stats"><div><small>WORDS</small><b>{wordIndex}/{WORDS.length}</b></div><div><small>TIME</small><b>{(elapsed / 1000).toFixed(1)}s</b></div><div><small>WPM</small><b>{wpm}</b></div><div><small>PROGRESS</small><b>{Math.round(progress)}%</b></div></div>
    <div className="kh-word-panel">
      {finished ? <><span className="kh-race-eyebrow">RACE COMPLETE</span><h3>Finish line crossed!</h3><p>You typed {WORDS.length} words at {wpm} WPM.</p><button className="kh-race-primary" onClick={start}><RotateCcw size={17}/> Race again</button></> : <><span className="kh-race-eyebrow">{running ? "TYPE TO ACCELERATE" : "READY WHEN YOU ARE"}</span><div className="kh-current-word">{currentWord}</div><input ref={inputRef} value={typed} onChange={e => handleChange(e.target.value)} disabled={!running} placeholder={running ? "Type the word above…" : "Press Start Race to begin"} autoComplete="off" autoCapitalize="off" spellCheck="false"/><button className="kh-race-primary" onClick={start}>{running ? "Restart Race" : "Start Race"}</button><small>25 words · Solo time trial · Offline ready</small></>}
    </div>
    <div className="kh-garage"><div className="kh-garage-heading"><h3>My Garage</h3><span>Custom PNG & SFX</span></div><div className="kh-upload-grid"><label className="kh-upload-card"><Upload size={19}/><b>Upload car PNG</b><small>{car ? "Car image saved" : "Transparent PNG · max 1 MB"}<input type="file" accept="image/png" onChange={e => uploadCar(e.target.files?.[0])}/></small></label>{[["engine","Engine loop SFX"],["acceleration","Acceleration SFX"],["start","Race start SFX"],["wrong","Wrong typing SFX"],["finish","Finish SFX"]].map(([key,label]) => <label className="kh-upload-card" key={key}><Volume2 size={19}/><b>{label}</b><small>{sounds[key] ? "Custom sound saved" : "MP3 / WAV / OGG · max 450 KB"}<input type="file" accept="audio/mpeg,audio/wav,audio/ogg,.mp3,.wav,.ogg" onChange={e => uploadSound(key,e.target.files?.[0])}/></small></label>)}</div>{error && <p className="kh-upload-error">{error}</p>}</div>
    <p className="kh-race-note"><Gauge size={15}/> This is the playable solo race foundation. Live online matchmaking will be added separately when real multiplayer services are connected.</p>
  </section>;
}
