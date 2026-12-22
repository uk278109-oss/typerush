import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, Flag, Gauge, RotateCcw, Volume2 } from "lucide-react";

const FINISH_METERS = 900;
const COMMANDS = [
  { word: "accelerate", action: "accelerate" },
  { word: "left", action: "left" },
  { word: "accelerate", action: "accelerate" },
  { word: "right", action: "right" },
  { word: "boost", action: "boost" },
  { word: "brake", action: "brake" },
  { word: "straight", action: "straight" },
  { word: "nitro", action: "nitro" },
];
const CARS = [
  { id: "red", name: "Redline", x: 0, y: 0 },
  { id: "blue", name: "Apex", x: 210, y: 0 },
  { id: "yellow", name: "Solar", x: 402, y: 0 },
  { id: "green", name: "Vector", x: 602, y: 0 },
  { id: "orange", name: "Blaze", x: 0, y: 100 },
  { id: "racer", name: "Racer", x: 405, y: 100 },
];
const SOUND_KEYS = ["engine", "acceleration", "start", "finish"];
const SOUND_STORAGE = "keyhit-race-";
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function readFile(file, type) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve("");
    if (type === "image" && !file.type.startsWith("image/png")) return reject(new Error("Please upload a PNG image."));
    if (type === "audio" && !["audio/mpeg", "audio/wav", "audio/x-wav", "audio/ogg"].includes(file.type)) return reject(new Error("Use MP3, WAV or OGG audio."));
    if (file.size > (type === "image" ? 1 : 0.45) * 1024 * 1024) return reject(new Error("File is too large. Please use a smaller file."));
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("The selected file could not be read."));
    reader.readAsDataURL(file);
  });
}

export default function RaceGarage() {
  const [selectedCar, setSelectedCar] = useState(CARS[0]);
  const [customCar, setCustomCar] = useState(() => localStorage.getItem(`${SOUND_STORAGE}car`) || "");
  const [sounds, setSounds] = useState(() => Object.fromEntries(SOUND_KEYS.map(key => [key, localStorage.getItem(`${SOUND_STORAGE}${key}`) || ""])));
  const [soundOn, setSoundOn] = useState(true);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [speed, setSpeed] = useState(0);
  const [distance, setDistance] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [lanePosition, setLanePosition] = useState(0);
  const [steering, setSteering] = useState(0);
  const [commandIndex, setCommandIndex] = useState(0);
  const [commandTyped, setCommandTyped] = useState("");
  const [typedCharacters, setTypedCharacters] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [completedCommands, setCompletedCommands] = useState(0);
  const [error, setError] = useState("");

  const inputRef = useRef({ accelerator: false, brake: false, steering: 0 });
  const speedRef = useRef(0);
  const distanceRef = useRef(0);
  const startTimeRef = useRef(0);
  const lastTickRef = useRef(0);
  const soundRef = useRef(sounds);
  const soundOnRef = useRef(soundOn);
  const engineRef = useRef(null);
  const controlTimeoutRef = useRef(null);
  const wheelRef = useRef(null);
  const currentCommand = COMMANDS[commandIndex % COMMANDS.length];

  const playSound = useCallback(key => {
    if (!soundOnRef.current || !soundRef.current[key]) return;
    const audio = new Audio(soundRef.current[key]);
    audio.volume = key === "engine" ? 0.35 : 0.8;
    audio.play().catch(() => {});
  }, []);

  useEffect(() => { soundRef.current = sounds; }, [sounds]);
  useEffect(() => { soundOnRef.current = soundOn; }, [soundOn]);

  const steer = useCallback(direction => {
    inputRef.current.steering = direction;
    setSteering(direction);
  }, []);

  const releaseControls = useCallback(() => {
    window.clearTimeout(controlTimeoutRef.current);
    inputRef.current.accelerator = false;
    inputRef.current.brake = false;
    steer(0);
  }, [steer]);

  useEffect(() => {
    window.addEventListener("blur", releaseControls);
    return () => {
      window.removeEventListener("blur", releaseControls);
    };
  }, [releaseControls]);

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = Math.min(now - lastTickRef.current, 100);
      lastTickRef.current = now;
      const controls = inputRef.current;
      const nextSpeed = clamp(
        speedRef.current + (controls.accelerator ? 64 : -9) * (delta / 1000) - (controls.brake ? 105 * (delta / 1000) : 0),
        0,
        180,
      );
      speedRef.current = nextSpeed;
      setSpeed(nextSpeed);
      setLanePosition(position => clamp(position + controls.steering * delta * 0.12, -112, 112));
      setElapsed(now - startTimeRef.current);
      const nextDistance = distanceRef.current + nextSpeed / 3.6 * (delta / 1000);
      distanceRef.current = nextDistance;
      setDistance(nextDistance);
      if (nextDistance >= FINISH_METERS) {
        setRunning(false);
        setFinished(true);
        window.clearTimeout(controlTimeoutRef.current);
        inputRef.current.accelerator = false;
        inputRef.current.brake = false;
        steer(0);
        playSound("finish");
      }
    }, 40);
    return () => window.clearInterval(timer);
  }, [playSound, running, steer]);

  useEffect(() => {
    if (!running || !soundOn || !sounds.engine) {
      if (engineRef.current) {
        engineRef.current.pause();
        engineRef.current = null;
      }
      return undefined;
    }
    const engine = new Audio(sounds.engine);
    engine.loop = true;
    engine.volume = 0.35;
    engineRef.current = engine;
    engine.play().catch(() => {});
    return () => {
      engine.pause();
      engineRef.current = null;
    };
  }, [running, soundOn, sounds.engine]);

  useEffect(() => {
    if (wheelRef.current) wheelRef.current.style.transform = `rotate(${steering * 38}deg)`;
  }, [steering]);

  function applyCommand(action) {
    window.clearTimeout(controlTimeoutRef.current);
    inputRef.current.accelerator = false;
    inputRef.current.brake = false;
    steer(0);

    let activeControl = "";
    let duration = 0;
    if (action === "accelerate") {
      inputRef.current.accelerator = true;
      activeControl = "accelerator";
      duration = 1100;
    } else if (action === "boost" || action === "nitro") {
      const boost = action === "nitro" ? 48 : 28;
      speedRef.current = clamp(speedRef.current + boost, 0, 180);
      setSpeed(speedRef.current);
      inputRef.current.accelerator = true;
      activeControl = "accelerator";
      duration = 1000;
    } else if (action === "brake") {
      inputRef.current.brake = true;
      activeControl = "brake";
      duration = 850;
    } else if (action === "left" || action === "right") {
      steer(action === "left" ? -1 : 1);
      activeControl = "steering";
      duration = 650;
    }

    if (activeControl) {
      controlTimeoutRef.current = window.setTimeout(() => {
        inputRef.current[activeControl] = activeControl === "steering" ? 0 : false;
        if (activeControl === "steering") steer(0);
      }, duration);
    }
  }

  function handleCommandChange(event) {
    const value = event.target.value.toLowerCase().replace(/[^a-z]/g, "").slice(0, currentCommand.word.length);
    if (value.length > commandTyped.length) {
      let newMistakes = 0;
      for (let index = commandTyped.length; index < value.length; index += 1) {
        if (value[index] !== currentCommand.word[index]) newMistakes += 1;
      }
      if (newMistakes) setMistakes(previous => previous + newMistakes);
    }
    setCommandTyped(value);
    if (value === currentCommand.word) {
      setTypedCharacters(previous => previous + currentCommand.word.length);
      setCompletedCommands(previous => previous + 1);
      setCommandTyped("");
      setCommandIndex(previous => previous + 1);
      applyCommand(currentCommand.action);
      playSound("acceleration");
    }
  }

  function startRace() {
    releaseControls();
    speedRef.current = 0;
    distanceRef.current = 0;
    startTimeRef.current = performance.now();
    lastTickRef.current = startTimeRef.current;
    setSpeed(0);
    setDistance(0);
    setElapsed(0);
    setLanePosition(0);
    setCommandIndex(0);
    setCommandTyped("");
    setTypedCharacters(0);
    setMistakes(0);
    setCompletedCommands(0);
    setFinished(false);
    setRunning(true);
    playSound("start");
  }

  async function upload(file, type) {
    const storageKey = `${SOUND_STORAGE}${type}`;
    try {
      const data = await readFile(file, type === "car" ? "image" : "audio");
      localStorage.setItem(storageKey, data);
      if (type === "car") setCustomCar(data);
      else setSounds(previous => ({ ...previous, [type]: data }));
      setError("");
    } catch (uploadError) {
      setError(uploadError.message);
    }
  }

  const progress = Math.min(100, distance / FINISH_METERS * 100);
  const wpm = elapsed > 0 ? Math.round(typedCharacters / 5 / (elapsed / 60000)) : 0;
  const accuracy = typedCharacters + mistakes > 0 ? Math.round(typedCharacters / (typedCharacters + mistakes) * 100) : 100;
  const spriteStyle = { "--sprite-x": `${selectedCar.x}px`, "--sprite-y": `${selectedCar.y}px` };

  return <section className="drive-game">
    <div className="drive-heading">
      <div><span className="drive-eyebrow">RISEUP ARCADE · DRIVING</span><h2>Take the wheel.</h2><p>Accelerate, steer around the road and race to the finish.</p></div>
      <button className="drive-sound" onClick={() => setSoundOn(value => !value)} aria-label={soundOn ? "Mute driving sounds" : "Enable driving sounds"}><Volume2 size={17}/><span>Sound {soundOn ? "on" : "off"}</span></button>
    </div>

    <div className="drive-car-select" aria-label="Choose your car">
      <span className="drive-eyebrow">CHOOSE YOUR RIDE</span>
      <div>{CARS.map(car => <button key={car.id} className={`drive-car-choice ${selectedCar.id === car.id ? "selected" : ""}`} onClick={() => { setSelectedCar(car); setCustomCar(""); localStorage.removeItem(`${SOUND_STORAGE}car`); }}>
        <span className="drive-car-thumb" style={{ "--thumb-x": `${car.x * 0.2875}px`, "--thumb-y": `${car.y * 0.2875}px` }}/>
        <small>{car.name}</small>
      </button>)}</div>
    </div>

    <div className={`drive-scene ${running ? "is-running" : ""}`} style={{ "--road-speed": `${Math.max(0.25, 4 - speed / 55)}s` }}>
      <div className="drive-scene-hud"><div><Gauge size={17}/><strong>{Math.round(speed)} <small>km/h</small></strong></div><div><Flag size={16}/><strong>{Math.max(0, FINISH_METERS - Math.round(distance))} <small>m left</small></strong></div><div className="drive-time">{(elapsed / 1000).toFixed(1)}s</div></div>
      <div className="drive-road">
        <div className="drive-road-edge left"/><div className="drive-road-edge right"/>
        <div className="drive-lane-marker marker-one"/><div className="drive-lane-marker marker-two"/>
        <div className="drive-track-progress"><i style={{ width: `${progress}%` }}/></div>
        <div className="drive-player-car" style={{ left: `calc(50% + ${lanePosition}px)`, "--car-tilt": `${steering * 2}deg` }}>
          {customCar ? <img src={customCar} alt="Your custom race car"/> : <span className="drive-car-sprite" style={spriteStyle} aria-label={`${selectedCar.name} race car`}/>}
        </div>
        {!running && !finished && <div className="drive-start-prompt"><b>Ready to race?</b><span>Type driving commands to control your car</span><button onClick={startRace}>Start engine <ArrowUp size={15}/></button></div>}
        {running && <div className="drive-command-panel">
          <span className="drive-command-label">TYPE THIS COMMAND TO DRIVE</span>
          <div className="drive-command-word" aria-live="polite">{currentCommand.word.split("").map((character, index) => <span className={index < commandTyped.length ? (commandTyped[index] === character ? "typed-correct" : "typed-wrong") : ""} key={`${commandIndex}-${index}`}>{character}</span>)}</div>
          <input autoFocus value={commandTyped} onChange={handleCommandChange} aria-label="Type the driving command" autoComplete="off" autoCapitalize="off" spellCheck="false" placeholder="Type the word above"/>
          <small>{completedCommands} commands · {mistakes} typing errors</small>
        </div>}
        {finished && <div className="drive-start-prompt race-finished"><b>Finish line crossed!</b><span>{wpm} WPM · {accuracy}% accuracy · {(elapsed / 1000).toFixed(1)} seconds</span><button onClick={startRace}><RotateCcw size={15}/> Race again</button></div>}
      </div>
      <div className="drive-scene-footer"><span>TYPE WORDS TO DRIVE</span><span>LEFT / RIGHT · STEER</span><span>BOOST / BRAKE · SPEED</span></div>
    </div>

    <div className="drive-command-stats">
      <div className="drive-wheel-panel"><span>STEERING</span><div className="drive-wheel" ref={wheelRef} role="img" aria-label="Steering wheel turns when typing left or right"/><small>Type “left” or “right” to steer</small></div>
      <div className="drive-stat"><span>WPM</span><strong>{wpm}</strong></div>
      <div className="drive-stat"><span>ACCURACY</span><strong>{accuracy}%</strong></div>
      <div className="drive-stat"><span>COMMANDS</span><strong>{completedCommands}</strong></div>
      <button className="drive-restart" onClick={startRace} aria-label="Restart race"><RotateCcw size={17}/><span>Restart race</span></button>
    </div>

    <div className="drive-garage">
      <details>
        <summary>My Garage <span>Upload your own car PNG and engine sounds</span></summary>
        <div className="drive-upload-grid">
          <label>Custom car PNG<input type="file" accept="image/png" onChange={event => upload(event.target.files?.[0], "car")}/><small>{customCar ? "Your PNG car is active" : "PNG · max 1 MB"}</small></label>
          {SOUND_KEYS.map(key => <label key={key}>{key[0].toUpperCase() + key.slice(1)} sound<input type="file" accept="audio/mpeg,audio/wav,audio/ogg,.mp3,.wav,.ogg" onChange={event => upload(event.target.files?.[0], key)}/><small>{sounds[key] ? "Custom sound saved" : "MP3, WAV or OGG"}</small></label>)}
        </div>
        {error && <p className="drive-upload-error" role="alert">{error}</p>}
      </details>
    </div>
    <p className="drive-note">A solo driving time trial. Online multiplayer will be added when live matchmaking is connected.</p>
  </section>;
}
