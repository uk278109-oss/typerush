import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

const SKILLS = {
  basic: { label: "Computer Basics", easy: ["type", "save", "file", "open", "copy", "menu", "text", "mouse", "desk", "data"], medium: ["keyboard", "monitor", "browser", "internet", "storage", "desktop", "software", "password"], hard: ["motherboard", "processor", "encryption", "configuration", "authentication", "troubleshooting"] },
  office: { label: "Office & Emails", easy: ["mail", "send", "team", "task", "plan", "work", "note", "goal"], medium: ["invoice", "client", "project", "budget", "meeting", "deadline", "proposal", "freelance"], hard: ["deliverable", "milestone", "stakeholder", "collaboration", "presentation", "professionalism"] },
  shortcuts: { label: "Keyboard Shortcuts", easy: ["Ctrl+C", "Ctrl+V", "Ctrl+X", "Ctrl+Z", "Ctrl+S", "Ctrl+A"], medium: ["Alt+Tab", "Ctrl+Tab", "Ctrl+F", "Ctrl+T", "Win+E", "Win+L"], hard: ["Ctrl+Shift+T", "Ctrl+Shift+Esc", "Win+Shift+S", "Ctrl+Shift+V", "Ctrl+Alt+Del"] },
  excel: { label: "Excel Formulas", easy: ["=SUM()", "=MIN()", "=MAX()", "=NOW()", "=LEN()", "=TRIM()"], medium: ["=AVERAGE()", "=COUNTIF()", "=SUMIF()", "=ROUND()", "=IF()", "=COUNTIFS()"], hard: ["=VLOOKUP()", "=XLOOKUP()", "=INDEX()", "=MATCH()", "=SUMIFS()", "=IFERROR()"] },
  coding: { label: "AI & Coding", easy: ["html", "css", "body", "div", "const", "loop"], medium: ["prompt", "python", "react", "script", "object", "github"], hard: ["async await", "json.parse()", "api_endpoint", "typescript", "machine_learning", "addEventListener"] }
};

const STORE = "typerush_wordattack_v2";
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const readProgress = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) || "{}");
    return {
      levels: { basic: 1, office: 1, shortcuts: 1, excel: 1, coding: 1, ...(raw.levels || {}) },
      xp: { basic: 0, office: 0, shortcuts: 0, excel: 0, coding: 0, ...(raw.xp || {}) },
      best: { basic: 0, office: 0, shortcuts: 0, excel: 0, coding: 0, ...(raw.best || {}) }
    };
  } catch {
    return { levels: { basic: 1, office: 1, shortcuts: 1, excel: 1, coding: 1 }, xp: { basic: 0, office: 0, shortcuts: 0, excel: 0, coding: 0 }, best: { basic: 0, office: 0, shortcuts: 0, excel: 0, coding: 0 } };
  }
};

function levelConfig(level, skill) {
  const bank = level <= 20 ? skill.easy : level <= 40 ? skill.medium : skill.hard;
  const tier = level <= 20 ? "EASY" : level <= 40 ? "MEDIUM" : level <= 60 ? "HARD" : level <= 100 ? "ADVANCED" : level <= 200 ? "PRO" : "EXPERT";
  const scale = Math.max(0, level - 40);
  return {
    bank,
    tier,
    speed: Math.min(1.65, (level <= 20 ? 0.34 + level * 0.018 : level <= 40 ? 0.72 + (level - 20) * 0.021 : 1.15 + scale * 0.004)),
    interval: Math.max(850, 2500 - level * 22),
    target: 50
  };
}

function playTone(kind = "hit") {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    const now = ctx.currentTime;
    if (kind === "hit") {
      osc.type = "sawtooth"; osc.frequency.setValueAtTime(920, now); osc.frequency.exponentialRampToValueAtTime(150, now + 0.16);
      gain.gain.setValueAtTime(0.12, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.start(now); osc.stop(now + 0.18);
    } else {
      osc.type = "triangle"; osc.frequency.setValueAtTime(180, now); osc.frequency.exponentialRampToValueAtTime(65, now + 0.22);
      gain.gain.setValueAtTime(0.13, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
      osc.start(now); osc.stop(now + 0.24);
    }
    osc.onended = () => ctx.close().catch(() => {});
  } catch {}
}

export default function WordAttack({ onAddXp }) {
  const [progress, setProgress] = useState(readProgress);
  const [category, setCategory] = useState("excel");
  const [status, setStatus] = useState("menu");
  const [typed, setTyped] = useState("");
  const [lives, setLives] = useState(3);
  const [destroyed, setDestroyed] = useState(0);
  const [runXp, setRunXp] = useState(0);
  const [message, setMessage] = useState("TYPE THE TARGET TO FIRE");
  const [soundOn, setSoundOn] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const canvasRef = useRef(null);
  const inputRef = useRef(null);
  const stateRef = useRef({ targets: [], lasers: [], particles: [], floats: [], shipX: 0, last: 0, spawn: 0, width: 900, height: 520, hitFlash: 0 });
  const level = progress.levels[category] || 1;
  const xp = progress.xp[category] || 0;
  const config = useMemo(() => levelConfig(level, SKILLS[category]), [level, category]);

  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(progress));
  }, [progress]);

  const updateProgress = useCallback((skill, patch) => {
    setProgress(prev => {
      const next = { ...prev, levels: { ...prev.levels }, xp: { ...prev.xp }, best: { ...prev.best } };
      if (patch.level != null) next.levels[skill] = patch.level;
      if (patch.xp != null) next.xp[skill] = patch.xp;
      if (patch.best != null) next.best[skill] = patch.best;
      return next;
    });
  }, []);

  const startGame = () => {
    stateRef.current = { ...stateRef.current, targets: [], lasers: [], particles: [], floats: [], spawn: 0, last: 0, shipX: (canvasRef.current?.clientWidth || 900) / 2 };
    setLives(3); setDestroyed(0); setRunXp(0); setTyped(""); setMessage("LOCK ON • TYPE THE TARGET");
    setStatus("playing");
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const spawnTarget = useCallback((s) => {
    const word = config.bank[Math.floor(Math.random() * config.bank.length)];
    const w = Math.max(104, word.length * 11 + 38);
    s.targets.push({ id: `${Date.now()}-${Math.random()}`, word, x: 28 + Math.random() * Math.max(1, s.width - w - 56), y: -55, w, h: 42, hp: 1, speed: config.speed * speedMultiplier * (0.78 + Math.random() * 0.45), hue: Math.random() > 0.5 ? 188 : 205 });
  }, [config, speedMultiplier]);

  const handleTyping = (value) => {
    setTyped(value);
    const s = stateRef.current;
    const target = s.targets.find(t => t.word.toLowerCase() === value.trim().toLowerCase());
    if (target) {
      s.lasers.push({ x1: s.shipX, y1: s.height - 68, x2: target.x + target.w / 2, y2: target.y + target.h / 2, life: 1 });
      for (let i = 0; i < 24; i++) s.particles.push({ x: target.x + target.w / 2, y: target.y + 20, vx: (Math.random() - .5) * 5, vy: (Math.random() - .5) * 5, life: 1, color: i % 3 ? "#00eaff" : "#ff9d3d" });
      s.floats.push({ x: target.x + target.w / 2, y: target.y, text: "+10 XP", life: 1 });
      s.targets = s.targets.filter(t => t.id !== target.id);
      s.hitFlash = 0.18;
      setDestroyed(n => n + 1); setRunXp(n => n + 10); setTyped(""); setMessage("TARGET DESTROYED • +10 XP");
      if (soundOn) playTone("hit");
      const newRun = runXp + 10;
      updateProgress(category, { xp: xp + 10, best: Math.max(progress.best[category] || 0, newRun) });
      if (onAddXp) onAddXp(10);
    }
  };

  useEffect(() => {
    if (status !== "playing") return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return undefined;
    let raf;
    const draw = (time) => {
      const s = stateRef.current;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(320, rect.width);
      const height = Math.max(360, rect.height);
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      s.width = width; s.height = height;
      const dt = Math.min(0.04, s.last ? (time - s.last) / 1000 : 0.016); s.last = time;
      const bg = ctx.createLinearGradient(0, 0, 0, height); bg.addColorStop(0, "#080f20"); bg.addColorStop(1, "#101b2e");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = "rgba(0,234,255,.12)"; ctx.lineWidth = 1;
      const horizon = height * .68;
      for (let x = -width; x < width * 2; x += 42) { ctx.beginPath(); ctx.moveTo(width/2 + (x-width/2)*.12, horizon); ctx.lineTo(x, height); ctx.stroke(); }
      for (let y = horizon; y < height; y += 22) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(width,y); ctx.stroke(); }
      for (let i = 0; i < 48; i++) { const x = (i * 137) % width; const y = (i * 71 + time * .012) % height; ctx.fillStyle = "rgba(125,220,255,.35)"; ctx.fillRect(x,y,2,2); }
      s.spawn += dt * 1000;
      if (s.spawn >= config.interval / speedMultiplier && s.targets.length < 5) { s.spawn = 0; spawnTarget(s); }
      s.targets.forEach(t => {
        t.y += t.speed * 60 * dt;
        ctx.save(); ctx.shadowBlur = 20; ctx.shadowColor = "#00eaff";
        const grad = ctx.createLinearGradient(t.x,t.y,t.x,t.y+t.h); grad.addColorStop(0,"#174b68"); grad.addColorStop(1,"#10233c");
        ctx.fillStyle = grad; ctx.strokeStyle = "#00eaff"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(t.x,t.y,t.w,t.h,10); ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0; ctx.fillStyle = "#e7fbff"; ctx.font = "bold 14px ui-monospace, monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(t.word,t.x+t.w/2,t.y+t.h/2);
        ctx.restore();
      });
      const missed = s.targets.filter(t => t.y > height - 90);
      if (missed.length) {
        s.targets = s.targets.filter(t => t.y <= height - 90);
        setLives(n => Math.max(0, n - missed.length)); setMessage("TARGET BREACHED • LIFE LOST");
        if (soundOn) playTone("miss");
      }
      s.lasers = s.lasers.filter(l => l.life > 0);
      s.lasers.forEach(l => { ctx.save(); ctx.globalAlpha = l.life; ctx.strokeStyle = "#00f5ff"; ctx.lineWidth = 5; ctx.shadowBlur = 24; ctx.shadowColor = "#00eaff"; ctx.beginPath(); ctx.moveTo(l.x1,l.y1); ctx.lineTo(l.x2,l.y2); ctx.stroke(); ctx.restore(); l.life -= dt * 5; });
      s.particles = s.particles.filter(p => p.life > 0);
      s.particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .06; p.life -= dt * 2.2; ctx.globalAlpha = Math.max(0,p.life); ctx.fillStyle = p.color; ctx.fillRect(p.x,p.y,4,4); }); ctx.globalAlpha = 1;
      s.floats = s.floats.filter(f => f.life > 0);
      s.floats.forEach(f => { f.y -= 35 * dt; f.life -= dt; ctx.globalAlpha = f.life; ctx.fillStyle = "#75ffbd"; ctx.font = "bold 18px Arial"; ctx.textAlign = "center"; ctx.fillText(f.text,f.x,f.y); }); ctx.globalAlpha = 1;
      s.shipX += (width/2 - s.shipX) * Math.min(1, dt * 5);
      const shipY = height - 43;
      ctx.save(); ctx.translate(s.shipX,shipY); ctx.shadowBlur = 26; ctx.shadowColor = "#00eaff";
      ctx.fillStyle = "#0b526d"; ctx.strokeStyle = "#8af7ff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0,-34); ctx.lineTo(29,17); ctx.lineTo(12,12); ctx.lineTo(0,19); ctx.lineTo(-12,12); ctx.lineTo(-29,17); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#00eaff"; ctx.beginPath(); ctx.ellipse(0,0,6,15,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = "#ff9d3d"; ctx.shadowColor = "#ff9d3d"; ctx.beginPath(); ctx.moveTo(-9,15); ctx.lineTo(0,31+Math.random()*5); ctx.lineTo(9,15); ctx.fill();
      ctx.restore();
      if (s.hitFlash > 0) { s.hitFlash -= dt; ctx.fillStyle = `rgba(0,238,255,${Math.max(0,s.hitFlash)*.6})`; ctx.fillRect(0,0,width,height); }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [status, config, spawnTarget, soundOn, speedMultiplier]);

  useEffect(() => {
    if (status === "playing" && lives <= 0) setStatus("over");
  }, [lives, status]);

  useEffect(() => {
    if (status === "playing" && destroyed >= config.target) {
      const nextLevel = level + 1;
      updateProgress(category, { level: nextLevel });
      setMessage(level % 20 === 0 ? "BOSS MILESTONE CLEARED!" : "LEVEL CLEARED!");
      setStatus("cleared");
    }
  }, [destroyed, status, config.target, level, category, updateProgress]);

  const chooseCategory = key => { setCategory(key); setTyped(""); setStatus("menu"); };
  const restart = () => { if (status === "cleared") setDestroyed(0); startGame(); };

  return <div className="wa-shell">
    <style>{`
      .wa-shell{--cyan:#00f0ff;--navy:#0b0f19;color:#eaf7ff;background:radial-gradient(ellipse at 50% -20%,#163b55 0,#0b1221 48%,#070b13 100%);border:1px solid #17364c;border-radius:20px;padding:clamp(12px,2vw,22px);font-family:Inter,system-ui,Arial,sans-serif;overflow:hidden}
      .wa-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px}.wa-brand{font-weight:900;letter-spacing:.12em;color:#eafcff}.wa-brand span{color:var(--cyan)}.wa-stats{display:flex;gap:8px;flex-wrap:wrap}.wa-stat{background:#101d30;border:1px solid #21445c;border-radius:10px;padding:8px 12px;font-size:12px;color:#9fb7cb}.wa-stat b{color:#fff;font-size:15px;margin-left:5px}
      .wa-cats{display:flex;gap:7px;overflow:auto;padding:3px 1px 12px}.wa-cats button{white-space:nowrap;background:#101b2d;color:#a9c0d5;border:1px solid #254158;border-radius:999px;padding:9px 13px;cursor:pointer}.wa-cats button.active{color:#00131a;background:var(--cyan);border-color:var(--cyan);font-weight:800}.wa-speed{display:flex;align-items:center;justify-content:center;gap:8px;margin:10px 0 14px;color:#9bb3c9;font-size:11px;letter-spacing:.08em}.wa-speed button{border:1px solid #31516a;background:#14253a;color:#d7f6ff;border-radius:8px;padding:8px 14px;cursor:pointer}.wa-speed button.active{background:#00f0ff;color:#00131a;border-color:#00f0ff;font-weight:900}
      .wa-arena{position:relative;border:1px solid #17617a;border-radius:16px;overflow:hidden;background:#080f1d;box-shadow:inset 0 0 45px #062c43,0 12px 35px #0008}.wa-canvas{display:block;width:100%;height:clamp(340px,55vw,520px)}.wa-overlay{position:absolute;top:12px;left:14px;right:14px;display:flex;justify-content:space-between;pointer-events:none;color:#9ec8da;font-size:11px;letter-spacing:.12em;text-shadow:0 2px 8px #000}.wa-overlay strong{color:#fff}
      .wa-control{display:flex;gap:9px;margin-top:12px}.wa-control input{min-width:0;flex:1;background:#07111f;border:1px solid #17617a;border-radius:12px;padding:14px;color:#fff;font-size:16px;outline:none}.wa-control input:focus{border-color:var(--cyan);box-shadow:0 0 0 3px #00f0ff20}.wa-btn{border:0;border-radius:11px;padding:12px 18px;background:var(--cyan);color:#00131a;font-weight:900;cursor:pointer}.wa-btn.secondary{background:#16283b;color:#d7f6ff;border:1px solid #31516a}.wa-message{min-height:22px;color:#70f6ff;font-size:12px;text-align:center;padding-top:9px;letter-spacing:.08em}
      .wa-screen{min-height:230px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px 16px;background:linear-gradient(145deg,#0d1a2d,#09111e);border:1px solid #1c465e;border-radius:16px}.wa-screen h2{font-size:clamp(22px,4vw,34px);margin:0 0 8px;color:#eafcff}.wa-screen p{max-width:540px;color:#9bb3c9;line-height:1.6}.wa-screen .wa-btn{margin-top:8px}.wa-modal{position:fixed;inset:0;background:#020711ed;z-index:1000;display:flex;align-items:center;justify-content:center;padding:12px}.wa-modal-card{position:relative;background:#101c30;border:1px solid var(--cyan);border-radius:16px;padding:18px;max-width:700px;width:100%;text-align:center}.wa-modal-card canvas{display:block;width:100%;height:auto;margin:12px 0}.wa-modal-card input{width:min(100%,340px);box-sizing:border-box;background:#07111f;color:white;border:1px solid #31516a;border-radius:9px;padding:11px}.wa-close{position:absolute;right:12px;top:10px;background:transparent;color:#fff;border:0;font-size:25px;cursor:pointer}.wa-modal-card h2{color:var(--cyan)}.wa-modal-card p{color:#9bb3c9}
      @media(max-width:520px){.wa-control{flex-wrap:wrap}.wa-control input{flex-basis:100%}.wa-btn{flex:1}.wa-stat{padding:7px 9px}.wa-canvas{height:390px}}
    `}</style>
    <div className="wa-top"><div className="wa-brand">TYPERUSH <span>/// WORD ATTACK</span></div>
      <div className="wa-stats"><div className="wa-stat">LEVEL <b>{level}</b></div><div className="wa-stat">XP <b>{xp}</b></div><div className="wa-stat">BEST <b>{progress.best[category] || 0}</b></div></div>
    </div>
    <div className="wa-cats">{Object.entries(SKILLS).map(([key, skill]) => <button key={key} className={category === key ? "active" : ""} onClick={() => chooseCategory(key)}>{skill.label}</button>)}</div>
    {status === "menu" && <div className="wa-screen"><h2>DEFEND THE DIGITAL GRID</h2><p>Type the falling formula, shortcut or skill word exactly. Your starfighter locks on and fires a cyan plasma laser. Every hit earns 10 XP.</p><p><b>{config.tier}</b> · Destroy 50 targets · 3 lives</p><div className="wa-speed">GAME SPEED {[1,1.5,2].map(v => <button key={v} className={speedMultiplier===v?"active":""} onClick={() => setSpeedMultiplier(v)}>{v}×</button>)}</div><button className="wa-btn" onClick={startGame}>START MISSION ▶</button></div>}
    {status === "playing" && <>
      <div className="wa-arena"><canvas ref={canvasRef} className="wa-canvas"/><div className="wa-overlay"><span>{config.tier} · SECTOR {level}</span><span><strong>{"♥ ".repeat(lives)}</strong> {destroyed}/50 · {speedMultiplier}×</span></div></div>
      <div className="wa-control"><input ref={inputRef} value={typed} onChange={e => handleTyping(e.target.value)} onKeyDown={e => { if (e.key === "Escape") setStatus("paused"); }} placeholder="Type the falling target here…" autoComplete="off" autoCapitalize="off" spellCheck="false" aria-label="Type target text"/><button className="wa-btn secondary" onClick={() => setStatus("paused")}>PAUSE</button></div>
      <div className="wa-message">{message}</div>
    </>}
    {status === "paused" && <div className="wa-screen"><h2>MISSION PAUSED</h2><p>Your progress in this mission is waiting.</p><button className="wa-btn" onClick={() => { setStatus("playing"); requestAnimationFrame(() => inputRef.current?.focus()); }}>RESUME</button> <button className="wa-btn secondary" onClick={() => setStatus("menu")}>EXIT</button></div>}
    {status === "cleared" && <div className="wa-screen"><h2>{level % 20 === 0 ? "BOSS MILESTONE CLEARED!" : "SECTOR CLEARED!"}</h2><p>Mission complete. +{destroyed * 10} XP earned. Your next sector is Level {level + 1}.</p><button className="wa-btn" onClick={restart}>NEXT LEVEL ▶</button></div>}
    {status === "over" && <div className="wa-screen"><h2>SHIP DESTROYED</h2><p>You destroyed {destroyed} targets and earned {runXp} XP this run. Your saved skill progress is safe.</p><button className="wa-btn" onClick={startGame}>TRY AGAIN</button><button className="wa-btn secondary" onClick={() => setStatus("menu")}>MAIN MENU</button></div>}
    <div className="wa-top" style={{marginTop:14,marginBottom:0}}><div className="wa-stat">MISSION XP <b>{runXp}</b></div><div className="wa-stats"><button className="wa-btn secondary" onClick={() => setSoundOn(v => !v)}>{soundOn ? "SOUND ON" : "SOUND OFF"}</button></div></div>
  </div>;
}
