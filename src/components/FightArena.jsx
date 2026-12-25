import { useEffect, useRef, useState } from "react";

const MOVES = {
  punch: { label: "PUNCH", damage: 8, word: "jab" },
  kick: { label: "KICK", damage: 12, word: "kick" },
  uppercut: { label: "UPPERCUT", damage: 18, word: "uppercut" },
  special: { label: "SPECIAL", damage: 24, word: "finish" },
};

export default function FightArena({ onWin }) {
  const [started, setStarted] = useState(false);
  const [player, setPlayer] = useState(100);
  const [enemy, setEnemy] = useState(100);
  const [message, setMessage] = useState("Press START FIGHT to enter the arena.");
  const [round, setRound] = useState(1);
  const [busy, setBusy] = useState(false);
  const [guard, setGuard] = useState(false);
  const [combo, setCombo] = useState(0);
  const [command, setCommand] = useState("");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  function start() {
    clearTimeout(timer.current);
    setPlayer(100); setEnemy(100); setRound(1); setCombo(0);
    setGuard(false); setBusy(false); setStarted(true);
    setMessage("Fight! Use the move buttons or type a command.");
  }

  function enemyTurn() {
    if (guard) {
      setPlayer(v => Math.max(0, v - 3));
      setMessage("Good block! You absorbed most of the hit.");
    } else {
      const hit = 6 + Math.floor(Math.random() * 8);
      setPlayer(v => Math.max(0, v - hit));
      setMessage(`Opponent countered for ${hit} damage. Block or dodge next time.`);
    }
    setGuard(false);
  }

  function move(name) {
    if (!started || busy || player <= 0 || enemy <= 0) return;
    if (name === "block") {
      setGuard(true); setMessage("Guard raised. The next incoming hit will be reduced.");
      return;
    }
    if (name === "dodge") {
      setBusy(true); setMessage("You dodged the incoming strike.");
      timer.current = setTimeout(() => { setBusy(false); setMessage("Your turn. Choose a move."); }, 500);
      return;
    }
    const data = MOVES[name];
    if (!data) return;
    setBusy(true);
    const bonus = combo >= 2 ? 4 : 0;
    const damage = data.damage + bonus;
    const next = Math.max(0, enemy - damage);
    setEnemy(next); setCombo(v => v + 1);
    setMessage(`${data.label}! ${damage} damage${bonus ? " — combo bonus!" : ""}`);
    timer.current = setTimeout(() => {
      setBusy(false);
      if (next <= 0) {
        setMessage("KNOCKOUT! You won the round.");
        setStarted(false);
        onWin?.();
        return;
      }
      enemyTurn();
    }, 650);
  }

  function submitCommand(e) {
    e.preventDefault();
    const word = command.trim().toLowerCase();
    setCommand("");
    const aliases = { jab: "punch", punch: "punch", kick: "kick", uppercut: "uppercut", finish: "special", special: "special", block: "block", guard: "block", dodge: "dodge" };
    if (aliases[word]) move(aliases[word]);
    else setMessage("Command not recognised. Try: jab, kick, uppercut, block, dodge, finish.");
  }

  const css = `
  .ra-root{color:#f4f4f4;background:#101010;border:1px solid #333;border-radius:22px;padding:clamp(14px,3vw,28px);max-width:980px;margin:20px auto;font-family:inherit}
  .ra-top{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
  .ra-tag{font-size:11px;letter-spacing:2px;color:#aaa}.ra-title{font-size:clamp(25px,5vw,42px);margin:5px 0 18px;font-weight:850}
  .ra-stage{height:260px;border:1px solid #393939;border-radius:16px;background:radial-gradient(ellipse at 50% 90%,#3a3a3a 0,#191919 42%,#090909 100%);position:relative;overflow:hidden;display:flex;align-items:end;justify-content:space-evenly;padding:25px 8%}
  .ra-stage:before{content:"";position:absolute;left:8%;right:8%;bottom:24px;height:2px;background:#666;box-shadow:0 0 30px #aaa}
  .ra-fighter{position:relative;width:74px;height:170px;z-index:1;filter:drop-shadow(0 8px 5px #000)}
  .ra-head{width:38px;height:38px;border:5px solid #ddd;border-radius:50%;margin:auto;background:#222}
  .ra-body{height:72px;width:38px;background:#ddd;border-radius:10px;margin:4px auto;position:relative}
  .ra-body:before,.ra-body:after{content:"";position:absolute;width:12px;height:66px;background:#bbb;top:3px;border-radius:8px}
  .ra-body:before{left:-17px;transform:rotate(18deg)}.ra-body:after{right:-17px;transform:rotate(-18deg)}
  .ra-legs{display:flex;justify-content:center;gap:9px}.ra-legs i{display:block;width:13px;height:52px;background:#aaa;border-radius:8px}
  .ra-enemy .ra-head{border-color:#888}.ra-enemy .ra-body{background:#888}.ra-enemy .ra-legs i{background:#777}
  .ra-health{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:18px 0}
  .ra-health label{display:flex;justify-content:space-between;font-size:12px;color:#ccc;margin-bottom:7px}
  .ra-track{height:10px;border-radius:10px;background:#333;overflow:hidden}.ra-fill{height:100%;background:#eee;transition:width .25s}.ra-fill.enemy{background:#999}
  .ra-message{min-height:48px;padding:13px 15px;background:#1c1c1c;border:1px solid #333;border-radius:12px;color:#ddd;margin:12px 0}
  .ra-controls{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
  .ra-btn{border:1px solid #555;background:#242424;color:#fff;border-radius:10px;padding:13px 8px;font-weight:750;cursor:pointer}
  .ra-btn:hover:not(:disabled){background:#444}.ra-btn:disabled{opacity:.35;cursor:not-allowed}
  .ra-primary{background:#f1f1f1;color:#111;border-color:#fff}.ra-primary:hover:not(:disabled){background:#ccc}
  .ra-command{display:flex;gap:8px;margin-top:12px}.ra-command input{min-width:0;flex:1;background:#080808;border:1px solid #555;color:#fff;border-radius:10px;padding:12px}
  .ra-hint{font-size:12px;color:#999;line-height:1.6;margin-top:12px}
  @media(max-width:560px){.ra-stage{height:210px;padding:18px 4%}.ra-fighter{transform:scale(.85);transform-origin:bottom}.ra-controls{grid-template-columns:repeat(2,1fr)}}
  `;
  return <section className="ra-root">
    <style>{css}</style>
    <div className="ra-top"><span className="ra-tag">RISEUP ORIGINAL COMBAT</span><span className="ra-tag">ROUND {round} · TRAINING ARENA</span></div>
    <h2 className="ra-title">Fight Arena</h2>
    <div className="ra-stage" aria-label="Two stylised fighters in an arena">
      <div className="ra-fighter"><div className="ra-head"/><div className="ra-body"/><div className="ra-legs"><i/><i/></div></div>
      <div className="ra-fighter ra-enemy"><div className="ra-head"/><div className="ra-body"/><div className="ra-legs"><i/><i/></div></div>
    </div>
    <div className="ra-health">
      <div><label><b>YOU</b><span>{player} HP</span></label><div className="ra-track"><div className="ra-fill" style={{width:`${player}%`}}/></div></div>
      <div><label><b>OPPONENT</b><span>{enemy} HP</span></label><div className="ra-track"><div className="ra-fill enemy" style={{width:`${enemy}%`}}/></div></div>
    </div>
    <div className="ra-message" role="status">{message}</div>
    {!started ? <button className="ra-btn ra-primary" onClick={start}>START FIGHT</button> :
      <div className="ra-controls">
        <button className="ra-btn" disabled={busy} onClick={() => move("punch")}>PUNCH · jab</button>
        <button className="ra-btn" disabled={busy} onClick={() => move("kick")}>KICK · kick</button>
        <button className="ra-btn" disabled={busy} onClick={() => move("uppercut")}>UPPERCUT</button>
        <button className="ra-btn" disabled={busy} onClick={() => move("special")}>SPECIAL · finish</button>
        <button className="ra-btn" disabled={busy} onClick={() => move("block")}>BLOCK</button>
        <button className="ra-btn" disabled={busy} onClick={() => move("dodge")}>DODGE</button>
      </div>}
    <form className="ra-command" onSubmit={submitCommand}>
      <input value={command} onChange={e => setCommand(e.target.value)} placeholder="Type a move: jab, kick, block..." aria-label="Type combat command"/>
      <button className="ra-btn ra-primary" type="submit" disabled={!started || busy}>SEND</button>
    </form>
    <p className="ra-hint">Prototype controls: jab / kick / uppercut / finish / block / dodge. Use the buttons on mobile. This is a playable browser prototype; full 3D character models and online matchmaking are separate upgrades.</p>
  </section>;
}
